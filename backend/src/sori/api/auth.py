"""Authentication and authorization dependencies."""

import uuid
from dataclasses import dataclass, field

import jwt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from sori.core.config import settings
from sori.infrastructure.persistence.models.user_profile import UserProfile
from sori.api.dependencies import get_db_session

ALL_JOB_PERMISSIONS = {
    "job:read",
    "job:read_all",
    "job:create",
    "job:update",
    "job:delete",
    "job:approve",
    "job:approve_offer",
    "job:publish",
    "job:cancel",
    "job:assign",
    "job:export",
    "job:import",
    "job:bulk_action",
    "ai:use",
}


@dataclass
class AuthContext:
    user_id: uuid.UUID
    tenant_id: uuid.UUID
    email: str
    full_name: str | None
    role: str
    permissions: set[str] = field(default_factory=set)

    def has_permission(self, permission: str) -> bool:
        return permission in self.permissions or "admin" in self.role

    def require_permission(self, permission: str) -> None:
        if not self.has_permission(permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Missing permission: {permission}",
            )


def _decode_token(token: str) -> dict:
    secret = settings.supabase_jwt_secret
    if secret:
        return jwt.decode(token, secret, algorithms=["HS256"], audience="authenticated")
    if settings.app_debug:
        return jwt.decode(token, options={"verify_signature": False})
    raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="JWT verification not configured")


def _ensure_user_profile(db: Session, user_id: uuid.UUID, email: str, tenant_id: uuid.UUID) -> UserProfile:
    profile = db.get(UserProfile, user_id)
    if profile:
        return profile

    from sori.infrastructure.persistence.models.tenant import Tenant

    tenant = db.get(Tenant, tenant_id)
    if not tenant:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Tenant not found")

    profile = UserProfile(
        id=user_id,
        tenant_id=tenant_id,
        email=email,
        full_name=email.split("@")[0],
        role="admin",
        permissions=list(ALL_JOB_PERMISSIONS),
    )
    db.add(profile)
    db.flush()
    return profile


def get_auth_context(
    authorization: str | None = Header(default=None),
    x_tenant_id: str | None = Header(default=None, alias="X-Tenant-Id"),
    db: Session = Depends(get_db_session),
) -> AuthContext:
    """Resolve authenticated user from Supabase JWT or dev headers."""
    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
        try:
            payload = _decode_token(token)
        except jwt.PyJWTError as exc:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

        sub = payload.get("sub")
        if not sub:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject")

        user_id = uuid.UUID(sub)
        email = payload.get("email", "")
        metadata = payload.get("user_metadata") or {}
        full_name = metadata.get("full_name")

        app_meta = payload.get("app_metadata") or {}
        tenant_raw = (
            app_meta.get("tenant_id")
            or x_tenant_id
            or settings.default_tenant_id
            or None
        )
        if not tenant_raw:
            raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Tenant context required")

        tenant_id = uuid.UUID(str(tenant_raw))
        profile = _ensure_user_profile(db, user_id, email, tenant_id)

        return AuthContext(
            user_id=user_id,
            tenant_id=profile.tenant_id,
            email=profile.email,
            full_name=profile.full_name or full_name,
            role=profile.role,
            permissions=set(profile.permissions or []),
        )

    if settings.app_debug and x_tenant_id:
        user_id = uuid.UUID(settings.dev_user_id)
        tenant_id = uuid.UUID(x_tenant_id)
        profile = _ensure_user_profile(db, user_id, "dev@sori.local", tenant_id)
        return AuthContext(
            user_id=user_id,
            tenant_id=tenant_id,
            email=profile.email,
            full_name=profile.full_name,
            role=profile.role,
            permissions=set(profile.permissions or ALL_JOB_PERMISSIONS),
        )

    raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Authentication required")


def require_permission(permission: str):
    """Dependency factory for permission checks."""

    def _checker(auth: AuthContext = Depends(get_auth_context)) -> AuthContext:
        auth.require_permission(permission)
        return auth

    return _checker

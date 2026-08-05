"""Initial jobs module schema with seed data.

Revision ID: 001_jobs_module
Revises:
Create Date: 2026-07-30
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001_jobs_module"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

DEFAULT_TENANT = "11111111-1111-1111-1111-111111111111"
DEFAULT_USER = "00000000-0000-0000-0000-000000000001"
COMPANY_1 = "22222222-2222-2222-2222-222222222222"
COMPANY_2 = "33333333-3333-3333-3333-333333333333"
AGREEMENT_1 = "44444444-4444-4444-4444-444444444444"
AGREEMENT_2 = "55555555-5555-5555-5555-555555555555"


def upgrade() -> None:
    op.create_table(
        "tenants",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("slug", sa.String(100), nullable=False, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )

    op.create_table(
        "user_profiles",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tenants.id"), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(200), nullable=True),
        sa.Column("role", sa.String(50), nullable=False, server_default="admin"),
        sa.Column("permissions", postgresql.ARRAY(sa.String()), nullable=False, server_default="{}"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_user_profiles_tenant_id", "user_profiles", ["tenant_id"])

    op.create_table(
        "companies",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tenants.id"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("status", sa.String(30), nullable=False, server_default="active_customer"),
        sa.Column("external_id", sa.String(100), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_companies_tenant_id", "companies", ["tenant_id"])

    op.create_table(
        "service_agreements",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tenants.id"), nullable=False),
        sa.Column("company_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("companies.id"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("status", sa.String(30), nullable=False, server_default="active"),
        sa.Column("fee_type", sa.String(20), nullable=False, server_default="contingency"),
        sa.Column("fee_percentage", sa.Numeric(5, 2), nullable=True),
        sa.Column("flat_fee_amount", sa.Numeric(15, 2), nullable=True),
        sa.Column("guarantee_days", sa.Integer(), nullable=False, server_default="90"),
        sa.Column("external_id", sa.String(100), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_service_agreements_tenant_id", "service_agreements", ["tenant_id"])
    op.create_index("ix_service_agreements_company_id", "service_agreements", ["company_id"])

    op.create_table(
        "jobs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tenants.id"), nullable=False),
        sa.Column("reference_code", sa.String(20), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("company_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("companies.id"), nullable=False),
        sa.Column("service_agreement_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("service_agreements.id"), nullable=False),
        sa.Column("status", sa.String(30), nullable=False, server_default="draft"),
        sa.Column("job_type", sa.String(20), nullable=False, server_default="professional"),
        sa.Column("seniority_level", sa.String(20), nullable=False, server_default="mid"),
        sa.Column("employment_type", sa.String(20), nullable=False, server_default="full_time"),
        sa.Column("department", sa.String(100), nullable=True),
        sa.Column("location_type", sa.String(20), nullable=False, server_default="hybrid"),
        sa.Column("location_city", sa.String(100), nullable=False, server_default=""),
        sa.Column("location_country", sa.String(2), nullable=False, server_default="US"),
        sa.Column("salary_min", sa.Numeric(15, 2), nullable=False, server_default="0"),
        sa.Column("salary_max", sa.Numeric(15, 2), nullable=False, server_default="0"),
        sa.Column("salary_currency", sa.String(3), nullable=False, server_default="USD"),
        sa.Column("salary_period", sa.String(10), nullable=False, server_default="annual"),
        sa.Column("headcount", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("priority", sa.String(10), nullable=False, server_default="medium"),
        sa.Column("is_confidential", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("internal_notes", sa.Text(), nullable=True),
        sa.Column("target_start_date", sa.Date(), nullable=True),
        sa.Column("fee_type", sa.String(20), nullable=False, server_default="contingency"),
        sa.Column("fee_percentage", sa.Numeric(5, 2), nullable=True),
        sa.Column("flat_fee_amount", sa.Numeric(15, 2), nullable=True),
        sa.Column("guarantee_days", sa.Integer(), nullable=False, server_default="90"),
        sa.Column("estimated_fee", sa.Numeric(15, 2), nullable=True),
        sa.Column("primary_recruiter_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("senior_recruiter_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("psychologist_required", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("presentation_target", sa.Integer(), nullable=False, server_default="3"),
        sa.Column("pending_approval", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("cancellation_reason", sa.String(50), nullable=True),
        sa.Column("cancellation_notes", sa.Text(), nullable=True),
        sa.Column("sla_target_days", sa.Integer(), nullable=False, server_default="90"),
        sa.Column("candidate_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("published_to_boards", postgresql.JSONB(), nullable=True),
        sa.Column("tags", postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("draft_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("opened_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("recruiting_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("first_interview_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("offer_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("filled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("guaranteed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("closed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("cancelled_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("tenant_id", "reference_code", name="uq_jobs_tenant_reference"),
    )
    op.create_index("ix_jobs_tenant_id", "jobs", ["tenant_id"])
    op.create_index("ix_jobs_status", "jobs", ["status"])
    op.create_index("ix_jobs_company_id", "jobs", ["company_id"])

    for table, cols in [
        ("job_requirements", ["tenant_id", "job_id"]),
        ("job_team_members", ["tenant_id", "job_id"]),
        ("job_status_history", ["tenant_id", "job_id"]),
        ("job_documents", ["tenant_id", "job_id"]),
        ("job_notes", ["tenant_id", "job_id"]),
        ("job_internal_comments", ["tenant_id", "job_id"]),
        ("job_audit_logs", ["tenant_id", "job_id"]),
    ]:
        pass

    op.create_table(
        "job_requirements",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("requirement_type", sa.String(30), nullable=False),
        sa.Column("requirement_value", sa.String(500), nullable=False),
        sa.Column("is_required", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("weight", sa.Integer(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_requirements_tenant_id", "job_requirements", ["tenant_id"])
    op.create_index("ix_job_requirements_job_id", "job_requirements", ["job_id"])

    op.create_table(
        "job_team_members",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("role", sa.String(30), nullable=False),
        sa.Column("assigned_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("assigned_by", postgresql.UUID(as_uuid=True), nullable=False),
    )
    op.create_index("ix_job_team_members_tenant_id", "job_team_members", ["tenant_id"])
    op.create_index("ix_job_team_members_job_id", "job_team_members", ["job_id"])

    op.create_table(
        "job_status_history",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("from_status", sa.String(30), nullable=True),
        sa.Column("to_status", sa.String(30), nullable=False),
        sa.Column("changed_by", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_status_history_tenant_id", "job_status_history", ["tenant_id"])
    op.create_index("ix_job_status_history_job_id", "job_status_history", ["job_id"])

    op.create_table(
        "job_documents",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("filename", sa.String(255), nullable=False),
        sa.Column("storage_path", sa.String(500), nullable=False),
        sa.Column("mime_type", sa.String(100), nullable=False),
        sa.Column("size_bytes", sa.BigInteger(), nullable=False),
        sa.Column("uploaded_by", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_documents_tenant_id", "job_documents", ["tenant_id"])
    op.create_index("ix_job_documents_job_id", "job_documents", ["job_id"])

    op.create_table(
        "job_notes",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_notes_tenant_id", "job_notes", ["tenant_id"])
    op.create_index("ix_job_notes_job_id", "job_notes", ["job_id"])

    op.create_table(
        "job_internal_comments",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_internal_comments_tenant_id", "job_internal_comments", ["tenant_id"])
    op.create_index("ix_job_internal_comments_job_id", "job_internal_comments", ["job_id"])

    op.create_table(
        "job_audit_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("tenant_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("job_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("event_type", sa.String(50), nullable=False),
        sa.Column("actor_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("metadata_json", postgresql.JSONB(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_job_audit_logs_tenant_id", "job_audit_logs", ["tenant_id"])
    op.create_index("ix_job_audit_logs_job_id", "job_audit_logs", ["job_id"])

    op.execute(
        f"""
        INSERT INTO tenants (id, name, slug) VALUES
        ('{DEFAULT_TENANT}', 'SORI Global', 'sori-global');
        """
    )
    op.execute(
        f"""
        INSERT INTO companies (id, tenant_id, name, status) VALUES
        ('{COMPANY_1}', '{DEFAULT_TENANT}', 'Acme Corporation', 'active_customer'),
        ('{COMPANY_2}', '{DEFAULT_TENANT}', 'Globex Industries', 'active_customer');
        """
    )
    op.execute(
        f"""
        INSERT INTO service_agreements (id, tenant_id, company_id, name, status, fee_type, fee_percentage, guarantee_days) VALUES
        ('{AGREEMENT_1}', '{DEFAULT_TENANT}', '{COMPANY_1}', 'Acme Executive Search 2026', 'active', 'contingency', 25.00, 90),
        ('{AGREEMENT_2}', '{DEFAULT_TENANT}', '{COMPANY_2}', 'Globex Professional Hiring', 'active', 'contingency', 20.00, 60);
        """
    )


def downgrade() -> None:
    op.drop_table("job_audit_logs")
    op.drop_table("job_internal_comments")
    op.drop_table("job_notes")
    op.drop_table("job_documents")
    op.drop_table("job_status_history")
    op.drop_table("job_team_members")
    op.drop_table("job_requirements")
    op.drop_table("jobs")
    op.drop_table("service_agreements")
    op.drop_table("companies")
    op.drop_table("user_profiles")
    op.drop_table("tenants")

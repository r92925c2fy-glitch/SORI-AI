"use client";

import { Building2 } from "lucide-react";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { companies } from "@/config/navigation";

export function CompanySelector() {
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");

  return (
    <Select value={companyId} onValueChange={setCompanyId}>
      <SelectTrigger className="hidden h-9 w-[180px] lg:flex">
        <div className="flex items-center gap-2">
          <Building2 className="text-muted-foreground h-4 w-4" />
          <SelectValue placeholder="Select company" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {companies.map((company) => (
          <SelectItem key={company.id} value={company.id}>
            {company.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

"use client";
import { getSession } from "@/utils/session";
import { useEffect, useState } from "react";
import { EcmRole } from "./enums";
import { ecmRole } from "./utils";

export const useEcmRole = () => {
  const [role, setRole] = useState<EcmRole>();
  useEffect(() => setRole(ecmRole(getSession("role"))), []);
  return role;
};

"use client";
import React from "react";
import { QzProvider } from "@/hooks/qz-hooks";

export default function QzProviderClient({ children }) {
    return <QzProvider autoConnect={true}>{children}</QzProvider>;
}

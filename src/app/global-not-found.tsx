import type { Metadata } from "next";
import Link from "next/link";
import { Bar } from "@/components/bar";
import { Shell, shellMetadata } from "./shell";

export const metadata: Metadata = { ...shellMetadata, title: "404, Evans Kano" };

/** The address says nothing reliable about the language here, so it speaks both. */
export default function NotFound() {
  return (
    <Shell lang="id">
      <main>
        <Bar />
        <div className="wrap head-text">
          <h1 className="h0">Belum ada di kepala saya</h1>
          <p className="lead">
            Halaman ini tidak ada. <span lang="en">This page isn’t in my head yet.</span>
          </p>
          <div className="row">
            <Link className="btn" href="/">
              Ke depan
            </Link>
            <Link className="btn btn-line" href="/en" lang="en">
              Home
            </Link>
          </div>
        </div>
      </main>
    </Shell>
  );
}

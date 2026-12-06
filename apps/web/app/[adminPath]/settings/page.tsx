"use client";

import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Download, Save } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { apiFetch } from "@/lib/api";
import { publicEnv } from "@/lib/env";
import { notify } from "@/lib/notify";

interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AuditLogEntry {
  _id: string;
  action: string;
  entity: string;
  entityId: string;
  ip: string;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data: settingsRes, mutate } = useSWR("/admin/settings", (url) =>
    apiFetch<StoreSettingsDTO>(url, { isAdmin: true })
  );
  const { data: contactsRes, mutate: mutateContacts } = useSWR("/admin/contacts", (url) =>
    apiFetch<ContactMessage[]>(url, { isAdmin: true })
  );
  const { data: auditRes } = useSWR("/admin/audit-logs?limit=15", (url) =>
    apiFetch<AuditLogEntry[]>(url, { isAdmin: true })
  );

  const [shippingFee, setShippingFee] = useState(60);
  const [freeShippingAbove, setFreeShippingAbove] = useState(799);
  const [announcementEnabled, setAnnouncementEnabled] = useState(true);
  const [announcementText, setAnnouncementText] = useState("");
  const [fssai, setFssai] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [blockedPincodes, setBlockedPincodes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const s = settingsRes?.data;
    if (!s) return;
    setShippingFee(s.shippingFee);
    setFreeShippingAbove(s.freeShippingAbove);
    setAnnouncementEnabled(s.announcement?.enabled ?? true);
    setAnnouncementText(s.announcement?.text || "");
    setFssai(s.fssai || "");
    setSupportEmail(s.supportEmail || "");
    setSupportPhone(s.supportPhone || "");
    setBlockedPincodes((s.blockedPincodes || []).join(", "));
  }, [settingsRes]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/admin/settings", {
        method: "PUT",
        isAdmin: true,
        body: JSON.stringify({
          shippingFee: Number(shippingFee),
          freeShippingAbove: Number(freeShippingAbove),
          announcement: { enabled: announcementEnabled, text: announcementText, link: "/shop" },
          socials: settingsRes?.data?.socials || {},
          fssai,
          supportEmail,
          supportPhone,
          blockedPincodes: blockedPincodes
            .split(",")
            .map((p) => p.trim())
            .filter((p) => /^[1-9][0-9]{5}$/.test(p)),
          serviceableStates: [],
        }),
      });
      notify.success("Store settings updated!");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const markRead = async (id: string, isRead: boolean) => {
    await apiFetch(`/admin/contacts/${id}`, {
      method: "PATCH",
      isAdmin: true,
      body: JSON.stringify({ isRead }),
    });
    await mutateContacts();
  };

  return (
    <AdminShell adminPath={adminPath} title="Store Settings, Inbox & Logs">
      <form
        onSubmit={handleSave}
        className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4"
      >
        <h2 className="font-heading text-xl font-bold text-neutral">Storefront Configuration</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text text-xs font-medium">Flat Shipping Fee (₹)</label>
            <input
              type="number"
              value={shippingFee}
              onChange={(e) => setShippingFee(Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium">Free Shipping Above (₹)</label>
            <input
              type="number"
              value={freeShippingAbove}
              onChange={(e) => setFreeShippingAbove(Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium">FSSAI Licence Number</label>
            <input
              type="text"
              value={fssai}
              onChange={(e) => setFssai(e.target.value)}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text text-xs font-medium">Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium">Support Phone</label>
            <input
              type="text"
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
        </div>

        <div>
          <label className="label-text text-xs font-medium">Announcement Bar Text</label>
          <input
            type="text"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            className="input input-bordered w-full bg-base-100 mt-1"
          />
          <label className="flex items-center gap-2 cursor-pointer text-xs mt-2">
            <input
              type="checkbox"
              checked={announcementEnabled}
              onChange={(e) => setAnnouncementEnabled(e.target.checked)}
              className="checkbox checkbox-xs checkbox-primary"
            />
            Show announcement bar
          </label>
        </div>

        <div>
          <label className="label-text text-xs font-medium">
            Non-Serviceable Pincodes (comma separated 6-digit pincodes)
          </label>
          <input
            type="text"
            value={blockedPincodes}
            onChange={(e) => setBlockedPincodes(e.target.value)}
            placeholder="e.g. 799001, 190001"
            className="input input-bordered w-full bg-base-100 mt-1"
          />
        </div>

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>

          <a
            href={`${publicEnv.NEXT_PUBLIC_API_URL}/admin/subscribers?format=csv`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm gap-2"
          >
            <Download className="w-4 h-4" /> Export Newsletter Subscribers (CSV)
          </a>
        </div>
      </form>

      {/* Contact Messages Inbox */}
      <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-neutral">Contact Enquiries</h2>
        {(contactsRes?.data || []).length > 0 ? (
          <div className="space-y-3">
            {contactsRes!.data.map((c) => (
              <div
                key={c._id}
                className="bg-base-100 border border-base-300 rounded-xl p-4 flex justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">
                    {c.name} ({c.email}) — <span className="text-secondary">{c.subject}</span>
                  </p>
                  <p className="text-neutral/85">{c.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => markRead(c._id, !c.isRead)}
                  className={`btn btn-xs ${c.isRead ? "btn-ghost" : "btn-primary"}`}
                >
                  {c.isRead ? "Read" : "Mark Read"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral/70">No contact messages yet.</p>
        )}
      </div>

      {/* Audit Logs */}
      <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-neutral">Recent Admin Audit Logs</h2>
        <div className="overflow-x-auto">
          <table className="table table-xs">
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {(auditRes?.data || []).map((log) => (
                <tr key={log._id}>
                  <td>{new Date(log.createdAt).toLocaleString("en-IN")}</td>
                  <td className="font-semibold">{log.action}</td>
                  <td>{log.entity}</td>
                  <td className="font-mono text-[11px]">{log.entityId}</td>
                  <td>{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

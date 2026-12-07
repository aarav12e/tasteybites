"use client";

import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Download, Mail, Save, Search, Users } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface SubscriberEntry {
  _id: string;
  email: string;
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
  const { data: subscribersRes } = useSWR("/admin/subscribers", (url) =>
    apiFetch<SubscriberEntry[]>(url, { isAdmin: true })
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
  const [instagramUrl, setInstagramUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [blockedPincodes, setBlockedPincodes] = useState("");
  const [saving, setSaving] = useState(false);
  const [subSearch, setSubSearch] = useState("");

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
    setInstagramUrl(s.socials?.instagram || "");
    setYoutubeUrl(s.socials?.youtube || "");
    setBlockedPincodes((s.blockedPincodes || []).join(", "));
  }, [settingsRes]);

  const subscribers = useMemo(() => subscribersRes?.data || [], [subscribersRes]);
  const filteredSubscribers = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, subSearch]);

  const contacts = useMemo(() => contactsRes?.data || [], [contactsRes]);
  const unreadCount = useMemo(() => contacts.filter((c) => !c.isRead).length, [contacts]);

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
          announcement: {
            enabled: announcementEnabled,
            text: announcementText.trim(),
            link: "/shop",
          },
          socials: {
            ...(settingsRes?.data?.socials || {}),
            instagram: instagramUrl.trim(),
            youtube: youtubeUrl.trim(),
          },
          fssai: fssai.trim(),
          supportEmail: supportEmail.trim(),
          supportPhone: supportPhone.trim(),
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
    try {
      await apiFetch(`/admin/contacts/${id}`, {
        method: "PATCH",
        isAdmin: true,
        body: JSON.stringify({ isRead }),
      });
      notify.success(isRead ? "Marked as read" : "Marked as unread");
      await mutateContacts();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not update message");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Store Settings, Subscribers & Inbox">
      {/* Storefront Config Form */}
      <form
        onSubmit={handleSave}
        className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading text-xl font-bold text-neutral">Storefront Configuration</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text text-xs font-medium block">Flat Shipping Fee (₹)</label>
            <input
              type="number"
              min={0}
              value={shippingFee}
              onChange={(e) => setShippingFee(Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">Free Shipping Above (₹)</label>
            <input
              type="number"
              min={0}
              value={freeShippingAbove}
              onChange={(e) => setFreeShippingAbove(Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">FSSAI Licence Number</label>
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
            <label className="label-text text-xs font-medium block">Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">Support Phone</label>
            <input
              type="text"
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text text-xs font-medium block">Instagram Profile URL</label>
            <input
              type="text"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/tasteiy"
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
          <div>
            <label className="label-text text-xs font-medium block">YouTube Channel URL</label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/@tasteiy"
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
        </div>

        <div>
          <label className="label-text text-xs font-medium block">Announcement Bar Text</label>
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
          <label className="label-text text-xs font-medium block">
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

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm rounded-xl gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Store Settings"}
          </button>
        </div>
      </form>

      {/* Festival & Newsletter Subscribers Table */}
      <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-heading text-xl font-bold text-neutral flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary" />
              Festival &amp; Newsletter Subscribers
            </h2>
            <span className="badge badge-sm bg-primary text-primary-content border-none font-bold">
              {subscribers.length}
            </span>
          </div>

          <a
            href="/api/proxy/admin/subscribers?format=csv"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm rounded-xl gap-2 bg-base-100"
          >
            <Download className="w-4 h-4" /> Export CSV
          </a>
        </div>

        {subscribers.length > 0 ? (
          <>
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Filter subscriber emails..."
                className="input input-sm input-bordered w-full pl-9 bg-base-100"
              />
            </div>

            <div className="overflow-x-auto bg-base-100 border border-base-300 rounded-xl max-h-72">
              <table className="table table-xs sm:table-sm">
                <thead>
                  <tr>
                    <th>Email Address</th>
                    <th>Subscribed On</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscribers.map((sub) => (
                    <tr key={sub._id} className="hover:bg-base-200/50">
                      <td className="font-medium text-neutral">{sub.email}</td>
                      <td className="text-xs text-neutral/70 whitespace-nowrap">
                        {new Date(sub.createdAt).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="text-sm text-neutral/70">No festival offer subscribers yet.</p>
        )}
      </div>

      {/* Contact Messages Inbox */}
      <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <h2 className="font-heading text-xl font-bold text-neutral flex items-center gap-2">
            <Mail className="w-5 h-5 text-secondary" />
            Contact Enquiries
          </h2>
          {unreadCount > 0 ? (
            <span className="badge badge-sm bg-secondary text-white border-none">
              {unreadCount} unread
            </span>
          ) : null}
        </div>

        {contacts.length > 0 ? (
          <div className="space-y-3">
            {contacts.map((c) => (
              <div
                key={c._id}
                className={`bg-base-100 border rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  c.isRead ? "border-base-300 opacity-85" : "border-primary/60"
                }`}
              >
                <div className="space-y-1 text-sm min-w-0">
                  <p className="font-semibold text-neutral">
                    {c.name} ({c.email}
                    {c.phone ? ` · ${c.phone}` : ""}) —{" "}
                    <span className="text-secondary">{c.subject}</span>
                  </p>
                  <p className="text-neutral/85 whitespace-pre-wrap">{c.message}</p>
                  <p className="text-[11px] text-neutral/55">
                    {new Date(c.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => markRead(c._id, !c.isRead)}
                  className={`btn btn-xs rounded-lg shrink-0 ${
                    c.isRead ? "btn-ghost" : "btn-primary"
                  }`}
                >
                  {c.isRead ? "Mark Unread" : "Mark Read"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral/70">No contact messages yet.</p>
        )}
      </div>

      {/* Audit Logs */}
      <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-neutral">Recent Admin Audit Logs</h2>
        {(auditRes?.data || []).length > 0 ? (
          <div className="overflow-x-auto bg-base-100 border border-base-300 rounded-xl">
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
                    <td className="whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="font-semibold">{log.action}</td>
                    <td>{log.entity}</td>
                    <td className="font-mono text-[11px]">{log.entityId}</td>
                    <td>{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-neutral/70">No audit log entries yet.</p>
        )}
      </div>
    </AdminShell>
  );
}

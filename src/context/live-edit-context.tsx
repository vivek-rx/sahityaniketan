"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getContentOverrides,
  getLiveEditorSession,
  resetContentOverride,
  restoreContentOverride,
  saveContentOverridesBatch,
} from "@/lib/actions/cms";
import {
  overrideMapKey,
  type ContentKind,
  type ContentLang,
  type ContentOverrideMap,
} from "@/lib/cms-types";

interface PendingChange {
  contentKey: string;
  lang: ContentLang;
  kind: ContentKind;
  value: string;
}

interface LiveEditContextValue {
  canEdit: boolean;
  adminEmail: string | null;
  adminRole: string | null;
  isEditMode: boolean;
  setEditMode: (on: boolean) => void;
  saving: boolean;
  statusMsg: string | null;
  errorMsg: string | null;
  pendingCount: number;
  getTextValue: (contentKey: string, lang: ContentLang, fallback: string) => string;
  getImageValue: (contentKey: string, lang: ContentLang, fallback: string) => string;
  hasOverride: (contentKey: string, lang: ContentLang) => boolean;
  hasPrevious: (contentKey: string, lang: ContentLang) => boolean;
  stageChange: (change: PendingChange) => void;
  saveAll: () => Promise<void>;
  discardAll: () => void;
  restoreKey: (contentKey: string, lang: ContentLang) => Promise<void>;
  resetKey: (contentKey: string, lang: ContentLang) => Promise<void>;
}

const LiveEditContext = createContext<LiveEditContextValue | null>(null);

export function LiveEditProvider({ children }: { children: React.ReactNode }) {
  const [canEdit, setCanEdit] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState<string | null>(null);
  const [isEditMode, setEditMode] = useState(false);
  const [overrides, setOverrides] = useState<ContentOverrideMap>({});
  const [pending, setPending] = useState<Record<string, PendingChange>>({});
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getContentOverrides(), getLiveEditorSession()])
      .then(([map, session]) => {
        if (cancelled) return;
        setOverrides(map || {});
        setCanEdit(Boolean(session?.canEdit));
        setAdminEmail(session?.email ?? null);
        setAdminRole(session?.role ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const flashStatus = useCallback((msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const flashError = useCallback((msg: string) => {
    setStatusMsg(null);
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg((cur) => (cur === msg ? null : cur)), 5500);
  }, []);

  const getTextValue = useCallback(
    (contentKey: string, lang: ContentLang, fallback: string) => {
      const k = overrideMapKey(contentKey, lang);
      if (pending[k]) return pending[k].value;
      if (overrides[k]) return overrides[k].value;
      return fallback;
    },
    [overrides, pending]
  );

  const getImageValue = useCallback(
    (contentKey: string, lang: ContentLang, fallback: string) => {
      const k = overrideMapKey(contentKey, lang);
      if (pending[k]) return pending[k].value;
      if (overrides[k]) return overrides[k].value;
      // Fallback to Marathi image override if another language doesn't have its own
      const mrKey = overrideMapKey(contentKey, "mr");
      if (pending[mrKey]?.kind === "image") return pending[mrKey].value;
      if (overrides[mrKey]?.kind === "image") return overrides[mrKey].value;
      return fallback;
    },
    [overrides, pending]
  );

  const hasOverride = useCallback(
    (contentKey: string, lang: ContentLang) =>
      Boolean(pending[overrideMapKey(contentKey, lang)] || overrides[overrideMapKey(contentKey, lang)]),
    [overrides, pending]
  );

  const hasPrevious = useCallback(
    (contentKey: string, lang: ContentLang) =>
      Boolean(overrides[overrideMapKey(contentKey, lang)]?.previousValue),
    [overrides]
  );

  const stageChange = useCallback((change: PendingChange) => {
    const k = overrideMapKey(change.contentKey, change.lang);
    setPending((prev) => ({ ...prev, [k]: change }));
  }, []);

  const discardAll = useCallback(() => {
    setPending({});
    flashStatus("Discarded unsaved edits");
  }, [flashStatus]);

  const saveAll = useCallback(async () => {
    const entries = Object.values(pending);
    if (!entries.length) {
      flashStatus("No changes to save");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await saveContentOverridesBatch(entries);
      setOverrides((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          const k = overrideMapKey(e.contentKey, e.lang);
          next[k] = {
            kind: e.kind,
            value: e.value,
            previousValue: prev[k]?.value ?? null,
          };
        }
        return next;
      });
      setPending({});
      flashStatus(`Saved ${entries.length} change${entries.length === 1 ? "" : "s"}`);
    } catch (err) {
      flashError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }, [pending, flashError, flashStatus]);

  const restoreKey = useCallback(
    async (contentKey: string, lang: ContentLang) => {
      setSaving(true);
      try {
        const restored = await restoreContentOverride(contentKey, lang);
        const k = overrideMapKey(contentKey, lang);
        setPending((prev) => {
          const next = { ...prev };
          delete next[k];
          return next;
        });
        setOverrides((prev) => {
          const next = { ...prev };
          if (restored === null) {
            delete next[k];
          } else {
            next[k] = {
              kind: prev[k]?.kind ?? "html",
              value: restored,
              previousValue: prev[k]?.value ?? null,
            };
          }
          return next;
        });
        flashStatus("Restored previous version");
      } catch (err) {
        flashError(err instanceof Error ? err.message : "Restore failed");
      } finally {
        setSaving(false);
      }
    },
    [flashError, flashStatus]
  );

  const resetKey = useCallback(
    async (contentKey: string, lang: ContentLang) => {
      setSaving(true);
      try {
        await resetContentOverride(contentKey, lang);
        const k = overrideMapKey(contentKey, lang);
        setPending((prev) => {
          const next = { ...prev };
          delete next[k];
          return next;
        });
        setOverrides((prev) => {
          const next = { ...prev };
          delete next[k];
          return next;
        });
        flashStatus("Reset to default");
      } catch (err) {
        flashError(err instanceof Error ? err.message : "Reset failed");
      } finally {
        setSaving(false);
      }
    },
    [flashError, flashStatus]
  );

  return (
    <LiveEditContext.Provider
      value={{
        canEdit,
        adminEmail,
        adminRole,
        isEditMode,
        setEditMode,
        saving,
        statusMsg,
        errorMsg,
        pendingCount: Object.keys(pending).length,
        getTextValue,
        getImageValue,
        hasOverride,
        hasPrevious,
        stageChange,
        saveAll,
        discardAll,
        restoreKey,
        resetKey,
      }}
    >
      {children}
    </LiveEditContext.Provider>
  );
}

export function useLiveEdit(): LiveEditContextValue {
  const ctx = useContext(LiveEditContext);
  if (!ctx) {
    return {
      canEdit: false,
      adminEmail: null,
      adminRole: null,
      isEditMode: false,
      setEditMode: () => {},
      saving: false,
      statusMsg: null,
      errorMsg: null,
      pendingCount: 0,
      getTextValue: (_k, _l, fb) => fb,
      getImageValue: (_k, _l, fb) => fb,
      hasOverride: () => false,
      hasPrevious: () => false,
      stageChange: () => {},
      saveAll: async () => {},
      discardAll: () => {},
      restoreKey: async () => {},
      resetKey: async () => {},
    };
  }
  return ctx;
}

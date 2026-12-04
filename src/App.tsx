import { useState, useEffect, useMemo } from "react"
import type { Document, OrganizationalUnit, UserAccount, View } from "./types"
import { DOCUMENT_CATEGORIES } from "./types"
import {
  fetchDocuments,
  createDocument,
  updateDocument,
  uploadDocumentVersion,
  deleteDocument,
  getToken,
  fetchCurrentUser,
  fetchOrganizationalUnits,
  logout as apiLogout,
  AUTH_EXPIRED_EVENT,
  mergeCategories,
  type DocumentFormData,
  WAKE_URL,
} from "./api"
import Header from "./components/Header"
import PublicView from "./components/PublicView"
import DocumentDetail from "./components/DocumentDetail"
import LoginView from "./components/LoginView"
import AdminView from "./components/AdminView"
import AccountSettingsView from "./components/AccountSettingsView"
import UserManagementView from "./components/UserManagementView"
import VerifyDocumentView from "./components/VerifyDocumentView"
import PuskesmasArchiveView from "./components/PuskesmasArchiveView"

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [waking, setWaking] = useState(false)
  const [view, setView] = useState<View>(
    () => window.location.pathname === "/verifikasi" ? "verify" : "public",
  )
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [returnView, setReturnView] = useState<View>("public")
  const [isAdmin, setIsAdmin] = useState(() => getToken() !== null)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null)
  const [units, setUnits] = useState<OrganizationalUnit[]>([])

  const loadDocuments = async () => {
    setLoading(true)
    setLoadError("")
    setWaking(false)
    try {
      const loadedDocuments = await fetchDocuments(() => setWaking(true))
      setDocuments(loadedDocuments)
    } catch (e) {
      setLoadError(
        e instanceof Error ? e.message : "Terjadi kesalahan saat memuat dokumen.",
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDocuments()
    if (getToken()) {
      fetchCurrentUser()
        .then((user) => {
          setCurrentUser(user)
          if (user.role === "administrator" || user.role === "super_admin") {
            fetchOrganizationalUnits()
              .then(setUnits)
              .catch((e: Error) => setLoadError(e.message))
          }
        })
        .catch(() => setCurrentUser(null))
    }
  }, [])

  useEffect(() => {
    const onExpired = () => {
      setIsAdmin(false)
      setCurrentUser(null)
      setView("public")
      setSelectedDoc(null)
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [])

  const handleNavigate = (target: View) => {
    if (target === "verify") {
      window.history.pushState({}, "", "/verifikasi")
    } else if (window.location.pathname === "/verifikasi") {
      window.history.pushState({}, "", "/")
    }
    setView(target)
    if (target !== "detail") setSelectedDoc(null)
  }

  const handleSelectDocument = (doc: Document) => {
    setReturnView(
      view === "internal" ? "internal" : view === "puskesmas" ? "puskesmas" : "public",
    )
    setSelectedDoc(doc)
    setView("detail")
  }

  const handleLogin = (user: UserAccount) => {
    setCurrentUser(user)
    setIsAdmin(true)
    setView("admin")
    void loadDocuments()
    if (user.role === "administrator" || user.role === "super_admin") {
      fetchOrganizationalUnits()
        .then(setUnits)
        .catch((e: Error) => setLoadError(e.message))
    }
  }

  const handleLogout = () => {
    void apiLogout()
    setIsAdmin(false)
    setCurrentUser(null)
    setView("public")
    setSelectedDoc(null)
  }

  const handleAddDocument = async (
    data: DocumentFormData,
    onProgress?: (progress: number) => void,
  ) => {
    const created = await createDocument(data, onProgress)
    setDocuments((prev) => [created, ...prev])
  }

  const handleUpdateDocument = async (
    data: DocumentFormData,
    onProgress?: (progress: number) => void,
  ) => {
    const updated = await updateDocument(data, onProgress)
    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
  }

  const handleUploadDocumentVersion = async (
    id: string,
    file: File,
    onProgress?: (progress: number) => void,
  ) => {
    const updated = await uploadDocumentVersion(id, file, onProgress)
    setDocuments((prev) => prev.map((document) => document.id === updated.id ? updated : document))
    setSelectedDoc(updated)
  }

  const handleDeleteDocument = async (id: string) => {
    await deleteDocument(id)
    setDocuments((prev) => prev.filter((d) => d.id !== id))
  }

  const categories = mergeCategories(
    [...DOCUMENT_CATEGORIES],
    documents.flatMap((doc) => {
      const legacyDoc = doc as Document & {
        kategori?: string
        type?: string
        jenis?: string
      }
      const category =
        legacyDoc.category ??
        legacyDoc.kategori ??
        legacyDoc.type ??
        legacyDoc.jenis
      return category ? [String(category)] : []
    }),
  )
  const publicDocuments = useMemo(
    () => documents.filter((document) => document.visibility === "public"),
    [documents],
  )

  const years = Array.from(
    new Set(
      documents.flatMap((doc) => {
        const legacyDoc = doc as Document & {
          tahun?: number | string
          createdAt?: string
          created_at?: string
          date?: string
        }
        const rawYear =
          legacyDoc.year ??
          legacyDoc.tahun ??
          legacyDoc.createdAt ??
          legacyDoc.created_at ??
          legacyDoc.date
        if (rawYear == null) return []
        if (
          typeof rawYear === "number" &&
          Number.isInteger(rawYear) &&
          rawYear >= 1000 &&
          rawYear <= 9999
        ) {
          return [rawYear]
        }
        const yearText = String(rawYear)
        const yearPrefix = yearText.match(/^(\d{4})(?:-|$)/)
        if (yearPrefix) return [Number(yearPrefix[1])]
        const year = new Date(rawYear).getFullYear()
        return Number.isNaN(year) ? [] : [year]
      }),
    ),
  ).sort((a, b) => b - a)

  if (loading && view !== "verify") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-4 text-slate-500">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
        <p>{waking ? "Server sedang disiapkan…" : "Memuat dokumen…"}</p>
        {waking && (
          <>
            <iframe src={WAKE_URL} title="wake" className="hidden" />
            <p className="max-w-lg text-center text-sm">
              Server tertidur saat lama tidak dipakai. Mohon tunggu sekitar 1–2
              menit, halaman akan terbuka otomatis.
            </p>
            <a
              href={WAKE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-brand-600 px-4 py-2 text-white"
            >
              Bangunkan server
            </a>
            <p className="max-w-lg text-center text-xs">
              Jika halaman tidak terbuka sendiri, klik tombol ini, tunggu 1–2
              menit, lalu kembali ke tab ini.
            </p>
          </>
        )}
      </div>
    )
  }

  // Login and detail views don't show the header
  if (view === "login") {
    return (
      <LoginView onLogin={handleLogin} onCancel={() => setView("public")} />
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Header
        isAdmin={isAdmin}
        user={currentUser}
        currentView={view === "detail" ? returnView : view}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
      {loadError && (
        <div className="bg-red-50 text-red-700 text-sm px-4 py-2 text-center">
          Gagal memuat dokumen: {loadError}
          <button
            type="button"
            className="ml-3 font-semibold underline"
            onClick={() => void loadDocuments()}
          >
            Coba lagi
          </button>
        </div>
      )}

      {view === "public" && (
        <PublicView
          documents={publicDocuments}
          categories={categories}
          years={years}
          onSelectDocument={handleSelectDocument}
        />
      )}
      {view === "internal" && isAdmin && (
        <PublicView
          documents={documents}
          categories={categories}
          years={years}
          onSelectDocument={handleSelectDocument}
          internalPortal
        />
      )}
      {view === "puskesmas" && (
        <PuskesmasArchiveView
          user={currentUser}
          categories={categories}
          onSelectDocument={handleSelectDocument}
          internalPortal={isAdmin}
        />
      )}

      {view === "detail" && selectedDoc && (
        <DocumentDetail
          document={selectedDoc}
          canUploadVersion={
            !!currentUser &&
            ["administrator", "super_admin", "pengelola_arsip", "admin_bidang", "pengelola_puskesmas"].includes(currentUser.role) &&
            (!["pengelola_arsip", "admin_bidang", "pengelola_puskesmas"].includes(currentUser.role) ||
              (selectedDoc.organizationalUnitId !== null &&
                currentUser.organizational_unit_id === selectedDoc.organizationalUnitId))
          }
          onUploadVersion={handleUploadDocumentVersion}
          onBack={() => setView(returnView)}
        />
      )}
      {view === "verify" && <VerifyDocumentView />}

      {view === "admin" && isAdmin && (
        <AdminView
          documents={documents}
          categories={categories}
          user={currentUser}
          units={units.filter((unit) => unit.unit_type === "DINAS")}
          onAdd={handleAddDocument}
          onUpdate={handleUpdateDocument}
          onDelete={handleDeleteDocument}
          onViewDocument={(doc) => {
            setSelectedDoc(doc)
            setView("detail")
          }}
        />
      )}
      {view === "account" && isAdmin && currentUser && (
        <AccountSettingsView
          user={currentUser}
          onUserUpdated={setCurrentUser}
        />
      )}
      {view === "users" && isAdmin && (currentUser?.role === "administrator" || currentUser?.role === "super_admin") && (
        <UserManagementView
          currentUser={currentUser}
          units={units}
          onUnitsChanged={setUnits}
        />
      )}
    </div>
  )
}

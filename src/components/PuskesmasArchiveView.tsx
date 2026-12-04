import { useEffect, useMemo, useState } from "react"
import type { Document, OrganizationalUnit, UserAccount } from "../types"
import {
  createPuskesmasDocument,
  fetchPuskesmas,
  fetchPuskesmasDocuments,
  type DocumentFormData,
} from "../api"
import DocumentModal from "./DocumentModal"
import PublicView from "./PublicView"

interface PuskesmasArchiveViewProps {
  user: UserAccount | null
  categories: string[]
  onSelectDocument: (document: Document) => void
  internalPortal?: boolean
}

export default function PuskesmasArchiveView({
  user,
  categories,
  onSelectDocument,
  internalPortal = false,
}: PuskesmasArchiveViewProps) {
  const [units, setUnits] = useState<OrganizationalUnit[]>([])
  const [selectedUnit, setSelectedUnit] = useState<OrganizationalUnit | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loadingUnits, setLoadingUnits] = useState(true)
  const [loadingDocuments, setLoadingDocuments] = useState(false)
  const [error, setError] = useState("")
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    let active = true
    fetchPuskesmas()
      .then((items) => {
        if (active) setUnits(items)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Daftar Puskesmas gagal dimuat.")
      })
      .finally(() => {
        if (active) setLoadingUnits(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedUnit) return
    let active = true
    setLoadingDocuments(true)
    setError("")
    fetchPuskesmasDocuments(selectedUnit.slug)
      .then((items) => {
        if (active) setDocuments(items)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Dokumen Puskesmas gagal dimuat.")
      })
      .finally(() => {
        if (active) setLoadingDocuments(false)
      })
    return () => {
      active = false
    }
  }, [selectedUnit])

  const canUpload = Boolean(
    selectedUnit &&
      user?.role === "pengelola_puskesmas" &&
      user.organizational_unit_id === selectedUnit.id,
  )

  const years = useMemo(
    () => [...new Set(documents.map((document) => document.year))].sort((a, b) => b - a),
    [documents],
  )

  const handleUpload = async (
    data: DocumentFormData,
    onProgress?: (progress: number) => void,
  ) => {
    if (!selectedUnit || !canUpload) {
      throw new Error("Anda tidak memiliki hak untuk mengunggah ke folder ini.")
    }
    const created = await createPuskesmasDocument(selectedUnit.slug, data, onProgress)
    setDocuments((current) => [created, ...current])
    setShowUpload(false)
  }

  if (selectedUnit) {
    return (
      <div>
        <div className="bg-gradient-to-br from-[#185e48] to-[#2b9272] px-4 py-8 text-white">
          <div className="mx-auto max-w-7xl">
            <button
              type="button"
              onClick={() => setSelectedUnit(null)}
              className="mb-4 text-sm font-medium text-green-100 hover:text-white"
            >
              ← Kembali ke semua Puskesmas
            </button>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-green-100">{selectedUnit.kapanewon}</p>
                <h1 className="font-display text-2xl font-bold sm:text-3xl">
                  Arsip Puskesmas {selectedUnit.name}
                </h1>
                <p className="mt-1 text-sm text-green-100">
                  {internalPortal
                    ? "Dokumen yang ditampilkan mengikuti hak akses akun Anda."
                    : "Dokumen publik yang tersedia untuk masyarakat."}
                </p>
              </div>
              {canUpload && (
                <button
                  type="button"
                  onClick={() => setShowUpload(true)}
                  className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#185e48] shadow hover:bg-green-50"
                >
                  + Unggah Dokumen Puskesmas
                </button>
              )}
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mx-auto max-w-7xl px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {loadingDocuments ? (
          <p className="py-16 text-center text-sm text-slate-500">Memuat dokumen Puskesmas…</p>
        ) : (
          <PublicView
            documents={documents}
            categories={categories}
            years={years}
            onSelectDocument={onSelectDocument}
            internalPortal={internalPortal}
            hideHeader
          />
        )}
        {showUpload && user && (
          <DocumentModal
            mode="add"
            categories={categories}
            user={user}
            units={[]}
            onSave={handleUpload}
            onClose={() => setShowUpload(false)}
            puskesmasUpload
          />
        )}
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            {internalPortal ? "Ruang Internal" : "Portal Publik"}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Arsip Puskesmas
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Pilih folder Puskesmas untuk mencari dan membuka dokumen.
          </p>
        </div>
        {error && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {loadingUnits ? (
          <p className="py-16 text-center text-sm text-slate-500">Memuat daftar Puskesmas…</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {units.map((unit) => {
              const isOwnUnit =
                user?.role === "pengelola_puskesmas" &&
                user.organizational_unit_id === unit.id
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnit(unit)}
                  className={`rounded-xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                    isOwnUnit
                      ? "border-emerald-500 ring-2 ring-emerald-100"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-3xl" aria-hidden="true">📁</span>
                    {isOwnUnit && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                        Instansi Anda
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 font-semibold text-slate-900">{unit.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">Kapanewon {unit.kapanewon}</p>
                  <p className="mt-4 text-xs font-medium text-brand-700">Buka folder →</p>
                </button>
              )
            })}
          </div>
        )}
        {!loadingUnits && units.length === 0 && !error && (
          <p className="py-16 text-center text-sm text-slate-500">Belum ada folder Puskesmas.</p>
        )}
      </div>
    </main>
  )
}

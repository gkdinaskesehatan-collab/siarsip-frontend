import logoDinkes from "@/assets/logo-dinkes.png"
import type { UserAccount, View } from "../types"

interface HeaderProps {
  isAdmin: boolean
  currentView: View
  user?: UserAccount | null
  onNavigate: (view: View) => void
  onLogout: () => void
}

export default function Header({
  isAdmin,
  currentView,
  user,
  onNavigate,
  onLogout,
}: HeaderProps) {
  const roleLabel =
    user?.role === "administrator" || user?.role === "super_admin"
      ? "Administrator"
      : user?.role === "pengelola_arsip" || user?.role === "admin_bidang"
        ? "Pengelola Arsip"
        : user?.role === "pengelola_puskesmas"
          ? "Pengelola Puskesmas"
        : "Pegawai Unit"
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-green-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-16 sm:min-h-[72px]">
          {/* Logo + App Name */}
          <button
            onClick={() => onNavigate(isAdmin ? "admin" : "public")}
            className="flex shrink-0 items-center gap-3 group"
          >
            <img
              src={logoDinkes}
              alt="Logo Dinas Kesehatan Gunungkidul"
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain flex-shrink-0"
            />
            <div className="text-left">
              <div className="whitespace-nowrap font-display font-800 text-base sm:text-lg leading-none text-[#185e48] tracking-tight">
                SI-DHAKSI
              </div>
              <div className="sm:whitespace-nowrap text-[10px] sm:text-xs text-[#2b9272] font-medium leading-tight mt-0.5">
                Dinas Kesehatan Kabupaten Gunungkidul
              </div>
            </div>
          </button>

          {/* Right side */}
          <div className="hidden xl:flex items-center gap-2">
            {isAdmin ? (
              <>
                <button
                  onClick={() => onNavigate("admin")}
                  className={`whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "admin"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => onNavigate("internal")}
                  className={`hidden md:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "internal"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Arsip Dinkes
                </button>
                <button
                  onClick={() => onNavigate("puskesmas")}
                  className={`hidden md:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "puskesmas"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Arsip Puskesmas
                </button>
                <button
                  onClick={() => onNavigate("verify")}
                  className={`hidden md:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "verify"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Verifikasi Dokumen
                </button>
                <button
                  onClick={() => onNavigate("account")}
                  className={`block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "account"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Akun Saya
                </button>
                {(user?.role === "administrator" || user?.role === "super_admin") && (
                  <button
                    onClick={() => onNavigate("users")}
                    className={`hidden sm:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                      currentView === "users"
                        ? "bg-brand-100 text-brand-800"
                        : "text-brand-700 hover:bg-brand-50"
                    }`}
                  >
                    Pengguna
                  </button>
                )}
                <span className="hidden sm:flex whitespace-nowrap items-center gap-1.5 bg-brand-50 text-brand-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-brand-200">
                  <span className="w-1.5 h-1.5 bg-brand-500 rounded-full"></span>
                  {roleLabel}
                </span>
                <button
                  onClick={onLogout}
                  className="whitespace-nowrap text-[13px] text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors border border-red-200"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate("verify")}
                  className="hidden sm:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md text-brand-700 hover:bg-brand-50"
                >
                  Verifikasi Dokumen
                </button>
                <button
                  onClick={() => onNavigate("public")}
                  className={`hidden sm:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "public" || currentView === "detail"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Arsip Dinkes
                </button>
                <button
                  onClick={() => onNavigate("puskesmas")}
                  className={`hidden sm:block whitespace-nowrap text-[13px] font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    currentView === "puskesmas"
                      ? "bg-brand-100 text-brand-800"
                      : "text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  Arsip Puskesmas
                </button>
                <button
                  onClick={() => onNavigate("login")}
                  className="flex whitespace-nowrap items-center gap-1.5 text-[13px] font-semibold bg-[#185e48] text-white px-3 py-1.5 rounded-lg hover:bg-[#154c3b] transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    />
                  </svg>
                  <span className="hidden sm:inline">Masuk</span>
                  <span className="sm:hidden">Login</span>
                </button>
              </>
            )}
          </div>
          <div className="xl:hidden">
            {isAdmin ? (
              <button
                onClick={onLogout}
                className="whitespace-nowrap text-[13px] text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors border border-red-200"
              >
                Keluar
              </button>
            ) : (
              <button
                onClick={() => onNavigate("login")}
                className="flex whitespace-nowrap items-center gap-1.5 text-[13px] font-semibold bg-[#185e48] text-white px-3 py-1.5 rounded-lg hover:bg-[#154c3b] transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                Masuk
              </button>
            )}
          </div>
        </div>
        <nav className="xl:hidden -mx-4 px-4 pb-2 flex items-center gap-2.5 overflow-x-auto border-t border-green-50">
          {isAdmin ? (
            <>
              <button
                onClick={() => onNavigate("admin")}
                className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                  currentView === "admin" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => onNavigate("internal")}
                className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                  currentView === "internal" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                }`}
              >
                Arsip Dinkes
              </button>
              <button
                onClick={() => onNavigate("puskesmas")}
                className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                  currentView === "puskesmas" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                }`}
              >
                Arsip Puskesmas
              </button>
              <button
                onClick={() => onNavigate("verify")}
                className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                  currentView === "verify" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                }`}
              >
                Verifikasi Dokumen
              </button>
              <button
                onClick={() => onNavigate("account")}
                className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                  currentView === "account" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                }`}
              >
                Akun Saya
              </button>
              {(user?.role === "administrator" || user?.role === "super_admin") && (
                <button
                  onClick={() => onNavigate("users")}
                  className={`shrink-0 whitespace-nowrap text-[13px] font-medium px-3 py-2 rounded-md ${
                    currentView === "users" ? "bg-brand-100 text-brand-800" : "text-brand-700"
                  }`}
                >
                  Pengguna
                </button>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => onNavigate("verify")}
                className={`shrink-0 whitespace-nowrap text-center text-[13px] font-semibold px-3 py-2 rounded-md ${
                  currentView === "verify" ? "bg-brand-100 text-brand-800" : "text-brand-700 hover:bg-brand-50"
                }`}
              >
                Verifikasi Dokumen
              </button>
              <button
                onClick={() => onNavigate("public")}
                className={`shrink-0 whitespace-nowrap text-center text-[13px] font-semibold px-3 py-2 rounded-md ${
                  currentView === "public" || currentView === "detail" ? "bg-brand-100 text-brand-800" : "text-brand-700 hover:bg-brand-50"
                }`}
              >
                Arsip Dinkes
              </button>
              <button
                onClick={() => onNavigate("puskesmas")}
                className={`shrink-0 whitespace-nowrap text-center text-[13px] font-semibold px-3 py-2 rounded-md ${
                  currentView === "puskesmas" ? "bg-brand-100 text-brand-800" : "text-brand-700 hover:bg-brand-50"
                }`}
              >
                Arsip Puskesmas
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

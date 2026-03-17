import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminLoginApi } from "@/lib/api";
import { setAdminSession } from "@/lib/adminSession";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "admin@arcloom.com", password: "Admin@123" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await adminLoginApi(form);
      setAdminSession(response.token, response.admin_email);
      toast.success("Admin login successful.");
      navigate("/admin");
    } catch {
      toast.error("Invalid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-7xl items-center px-4 py-16 md:px-8" data-testid="admin-login-page">
      <section className="w-full max-w-md border border-[#5d3a2c] bg-[#170f0f] p-6" data-testid="admin-login-card">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059]" data-testid="admin-login-kicker">ArcLoom Operations</p>
        <h1 className="mt-2 font-display text-4xl text-[#F4E7CF]" data-testid="admin-login-title">Admin Login</h1>
        <p className="mt-2 text-sm text-[#d8c8ae]" data-testid="admin-login-description">Manage catalog, discounts, collections, and business insights.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} data-testid="admin-login-form">
          <Input
            type="email"
            className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            data-testid="admin-login-email-input"
          />
          <Input
            type="password"
            className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            data-testid="admin-login-password-input"
          />
          <Button className="w-full rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]" disabled={loading} data-testid="admin-login-submit-button">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </section>
    </main>
  );
}

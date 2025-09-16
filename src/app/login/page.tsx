"use client";
import { useRouter } from "next/navigation";

const demoUsers = [
  { id: "00000000-0000-0000-0000-000000000001", name: "Alice" },
  { id: "00000000-0000-0000-0000-000000000002", name: "Bob" },
];

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async (user: { id: string; name: string }) => {
    localStorage.setItem("user", JSON.stringify(user));
    window.dispatchEvent(new Event("storage"));

    await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id: user.id }),
    });

    router.push("/buyers");
  };

  return (
    <main className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">Demo Login</h1>
      <div className="space-y-2">
        {demoUsers.map((u) => (
          <button
            key={u.id}
            onClick={() => handleLogin(u)}
            className="w-full p-2 border rounded bg-blue-100 hover:bg-blue-200"
          >
            Login as {u.name}
          </button>
        ))}
      </div>
    </main>
  );
}

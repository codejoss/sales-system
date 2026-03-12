import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { useOperator } from "@/store/operatorContext";
import { useStaff } from "@/hooks/useData";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function LoginPage() {
  const { data: staff = [], isLoading } = useStaff();
  const { login } = useOperator();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  const handleLogin = () => {
    if (!selected) return;
    const member = staff.find((s) => s.id === selected);
    login(member);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-sidebar flex items-center justify-center p-4">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4 shadow-xl">
            <Package className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            Sales Ready
          </h1>
          <p className="text-sidebar-foreground/60 mt-1 text-sm">
            Sistema de Gestión de Ventas
          </p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle>¿Quién está operando?</CardTitle>
            <CardDescription>
              Selecciona tu nombre para continuar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-12 rounded-lg bg-muted/80 border border-border/60 shadow-sm animate-pulse"
                  />
                ))}
              </div>
            ) : staff.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay encargados registrados. Agrega uno en la base de datos.
              </p>
            ) : (
              staff.map((member) => (
                <button
                  key={member.id}
                  onClick={() => setSelected(member.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all text-left ${
                    selected === member.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      selected === member.id
                        ? "bg-primary text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{member.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {member.role}
                    </p>
                  </div>
                </button>
              ))
            )}

            <Button
              className="w-full mt-2"
              size="lg"
              disabled={!selected}
              onClick={handleLogin}
            >
              Entrar al sistema
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

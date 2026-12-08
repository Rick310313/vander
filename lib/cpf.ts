// CPF: guarda só os 11 números. Validação pelos dígitos verificadores.
export const onlyDigits = (s: string) => (s || "").replace(/\D/g, "");

export function isValidCpf(input: string) {
  const c = onlyDigits(input);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(c[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}

export const formatCpf = (s: string | null | undefined) => {
  const c = onlyDigits(s ?? "");
  return c.length === 11 ? `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}` : s ?? "—";
};

// Para mostrar a terceiros (ex.: lista da gestão): ***.456.789-**
export const maskCpf = (s: string | null | undefined) => {
  const c = onlyDigits(s ?? "");
  return c.length === 11 ? `***.${c.slice(3, 6)}.${c.slice(6, 9)}-**` : "—";
};

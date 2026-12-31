export const formatMoney = (value: unknown) =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("pt-BR");
};

export const formatMonth = (dateStr: string) => {
  if (!dateStr) return "";

  // pega só a parte da data (sem timezone)
  const [year, month] = dateStr.split("T")[0].split("-");

  return `${month}/${year}`;
};
export function handleCurrencyChange(
  value: string,
  setter: (formatted: string) => void,
) {
  setter(formatMoney(Number(value.replace(/\D/g, "")) / 100));
}
export function parseCurrency(value: string) {
  return Number(
    value.replace("R$", "").replace(/\./g, "").replace(",", ".").trim(),
  );
}

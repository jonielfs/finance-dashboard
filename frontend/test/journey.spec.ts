import { expect, test } from "@playwright/test";
import { createServer } from "vite";
import { once } from "node:events";

test("cadastro, sessão, lançamentos, filtros, meta e saída", async ({
  page,
}, testInfo) => {
  test.setTimeout(60000);
  if (!process.env.FINANCE_TEST_CONTAINER || !process.env.REGISTER_KEY)
    throw new Error("Use npm run test:e2e no backend");
  const { default: app } = await import("../../backend/dist/app.js");
  const api = app.listen(0, "127.0.0.1");
  await once(api, "listening");
  const addr = api.address();
  if (!addr || typeof addr === "string") throw new Error("API não iniciou");
  process.env.VITE_API_URL = "http://127.0.0.1:" + addr.port;
  const ui = await createServer({
    server: { host: "127.0.0.1", port: 43102, strictPort: true, hmr: false },
    envDir: false,
  });
  try {
    await ui.listen();
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const fill = (name: string, value: string) =>
      page.getByPlaceholder(name).fill(value);
    const credentials = async () => {
      await fill("Usuário", "browser@example.test");
      await fill("Senha", "example123");
    };
    await page.goto("http://127.0.0.1:43102");
    await button("Criar conta").click();
    await credentials();
    await fill("Chave de acesso", process.env.REGISTER_KEY);
    const dialog = page.waitForEvent("dialog");
    const submit = button("Cadastrar").click();
    const alert = await dialog;
    expect(alert.message()).toBe("Usuário criado com sucesso!");
    await alert.accept();
    await submit;
    await button("Voltar").click();
    await credentials();
    await fill("Senha", "incorrect");
    await button("Entrar").click();
    await expect(page.getByText("Credenciais inválidas")).toBeVisible();
    await fill("Senha", "example123");
    await button("Entrar").click();
    await button("Cartões").click();
    await fill("Nome do cartão", "Azul");
    await button("Adicionar").click();
    await expect(page.getByText("Azul", { exact: true })).toBeVisible();
    await button("Compras").click();
    await fill("Descrição", "Compra E2E");
    await fill("Valor (R$)", "10000");
    await page.getByRole("spinbutton").fill("3");
    await page.getByRole("combobox").selectOption({ label: "Azul" });
    await fill("Mês 1ª Parcela", "122026");
    await button("Adicionar").click();
    await expect(page.getByText("Compra E2E")).toBeVisible();
    await button("Faturas").click();
    const selects = page.getByRole("combobox");
    await selects.first().selectOption({ label: "Azul" });
    await fill("Valor (R$)", "10000");
    await button("Adicionar").click();
    await button("Editar").click();
    await page.locator("li select").selectOption("PAID");
    await button("Salvar").click();
    await expect(page.getByText("PAID", { exact: true })).toBeVisible();
    await selects.nth(3).selectOption(await selects.nth(2).inputValue());
    await selects.nth(4).selectOption({ label: "Azul" });
    page.once("dialog", (d) => d.dismiss());
    await button("Deletar").click();
    await expect(button("Editar")).toBeVisible();
    await button("Meta").click();
    await fill("Valor da meta", "500");
    await button("Salvar").click();
    await expect(page.getByText(/Atual:.*500/)).toBeVisible();
    await button("Dashboard").click();
    await expect(page.locator(".recharts-surface").first()).toBeVisible();
    await expect(page.getByText("Gasto do mês").locator("..")).toHaveCSS(
      "border-left-color",
      "rgb(37, 99, 235)",
    );
    await page.getByText("Média diária").hover();
    await expect(page.getByText(/Gasto médio por dia/)).toBeVisible();
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 850 });
      await page.screenshot({
        path: testInfo.outputPath("dashboard-" + width + ".png"),
        fullPage: true,
      });
    }
    await button("Sair").click();
    await expect(button("Entrar")).toBeVisible();
    await credentials();
    await button("Entrar").click();
    await page.route("**/auth/logout", (route) =>
      route.fulfill({ status: 500, json: { error: "offline" } }),
    );
    await button("Sair").click();
    await expect(button("Entrar")).toBeVisible();
  } finally {
    await ui.close();
    api.close();
  }
});

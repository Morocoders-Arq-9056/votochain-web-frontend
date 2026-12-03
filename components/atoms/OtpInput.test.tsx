import { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { OtpInput } from "./OtpInput";

function Harness({ initial = "" }: { initial?: string }) {
  const [code, setCode] = useState(initial);
  return (
    <>
      <OtpInput value={code} onChange={setCode} />
      <output data-testid="code">{code}</output>
    </>
  );
}

function boxes() {
  return screen.getAllByRole("textbox");
}

function code() {
  return screen.getByTestId("code").textContent ?? "";
}

describe("OtpInput", () => {
  it("tipeo de izquierda a derecha arma el código", () => {
    render(<Harness />);
    const [first, second] = boxes();
    fireEvent.change(first, { target: { value: "4" } });
    fireEvent.change(second, { target: { value: "8" } });
    expect(code()).toBe("48");
  });

  it("re-tipear sobre una casilla ocupada reemplaza sin duplicar", () => {
    render(<Harness initial="8" />);
    // El DOM antepone el dígito visible al tipear: "8" + "3".
    fireEvent.change(boxes()[0], { target: { value: "83" } });
    expect(code()).toBe("3");
  });

  it("retroceso borra el dígito de la casilla", () => {
    render(<Harness initial="48" />);
    fireEvent.change(boxes()[1], { target: { value: "" } });
    expect(code()).toBe("4");
  });

  it("retroceso en casilla vacía borra la anterior y mueve el foco", () => {
    render(<Harness initial="8" />);
    const [, second] = boxes();
    second.focus();
    fireEvent.keyDown(second, { key: "Backspace" });
    expect(code()).toBe("");
    expect(document.activeElement).toBe(boxes()[0]);
  });

  it("pegar el código completo lo distribuye", () => {
    render(<Harness />);
    fireEvent.change(boxes()[0], { target: { value: "482913" } });
    expect(code()).toBe("482913");
  });

  it("ignora letras y avanza el foco al tipear", () => {
    render(<Harness />);
    const [first] = boxes();
    fireEvent.change(first, { target: { value: "a" } });
    expect(code()).toBe("");
    fireEvent.change(first, { target: { value: "4" } });
    expect(code()).toBe("4");
    expect(document.activeElement).toBe(boxes()[1]);
  });
});

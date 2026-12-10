import { describe, it, expect } from "@jest/globals";
import { calcularAngulo3D, Landmark3D } from "../poseMath";

describe("calcularAngulo3D", () => {
  it("devuelve 90° para un ángulo recto", () => {
    const a: Landmark3D = { x: 0, y: 1, z: 0 };
    const b: Landmark3D = { x: 0, y: 0, z: 0 };
    const c: Landmark3D = { x: 1, y: 0, z: 0 };

    expect(calcularAngulo3D(a, b, c)).toBeCloseTo(90);
  });

  it("devuelve 180° cuando los tres puntos están alineados", () => {
    const a: Landmark3D = { x: 0, y: 0, z: 0 };
    const b: Landmark3D = { x: 0, y: 1, z: 0 };
    const c: Landmark3D = { x: 0, y: 2, z: 0 };

    expect(calcularAngulo3D(a, b, c)).toBeCloseTo(180);
  });

  it("devuelve 0° cuando los segmentos se superponen sin producir NaN", () => {
    const a: Landmark3D = { x: 0, y: 1, z: 0 };
    const b: Landmark3D = { x: 0, y: 0, z: 0 };
    const c: Landmark3D = { x: 0, y: 1, z: 0 };

    const angulo = calcularAngulo3D(a, b, c);
    expect(angulo).not.toBeNaN();
    expect(angulo).toBeCloseTo(0);
  });

  it("considera la profundidad Z en el cálculo 3D", () => {
    const a: Landmark3D = { x: 0, y: 0, z: 1 };
    const b: Landmark3D = { x: 0, y: 0, z: 0 };
    const c: Landmark3D = { x: 1, y: 0, z: 0 };

    expect(calcularAngulo3D(a, b, c)).toBeCloseTo(90);
  });
});
import { describe, it, expect } from "@jest/globals";
import { MotorRepeticiones, CATALOGO_EJERCICIOS } from "../MotorRepeticiones";
import { Landmark3D } from "../../utils/poseMath";

// Helper de test: genera 33 landmarks donde los índices [p1, p2, p3] forman `anguloGrados`
function crearFrameConAngulo(anguloGrados: number, p1: number, p2: number, p3: number, visibility = 0.9): Landmark3D[] {
  const puntos: Landmark3D[] = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    z: 0,
    visibility,
  }));

  const rad = (anguloGrados * Math.PI) / 180;
  // Vértice en (0, 0, 0), un extremo en (1, 0, 0)
  puntos[p1] = { x: 1, y: 0, z: 0, visibility };
  puntos[p2] = { x: 0, y: 0, z: 0, visibility };
  // El otro extremo rotado `anguloGrados` en el plano XY
  puntos[p3] = { x: Math.cos(rad), y: Math.sin(rad), z: 0, visibility };

  return puntos;
}

describe("MotorRepeticiones", () => {
  it("inicia en 0 repeticiones y sin completar", () => {
    const motor = new MotorRepeticiones(CATALOGO_EJERCICIOS.SENTADILLA);
    const estado = motor.procesar(crearFrameConAngulo(170, 24, 26, 28));

    expect(estado.repeticiones).toBe(0);
    expect(estado.completado).toBe(false);
  });

  it("no cuenta repetición si baja a fase activa pero no vuelve a reposo", () => {
    const motor = new MotorRepeticiones(CATALOGO_EJERCICIOS.SENTADILLA);

    motor.procesar(crearFrameConAngulo(170, 24, 26, 28)); // Parado
    const estadoAbajo = motor.procesar(crearFrameConAngulo(90, 24, 26, 28)); // Agachado (<= 95°)

    expect(estadoAbajo.repeticiones).toBe(0);
    expect(estadoAbajo.completado).toBe(false);
  });

  it("cuenta 1 repetición al completar el ciclo reposo, activo, reposo", () => {
    const motor = new MotorRepeticiones(CATALOGO_EJERCICIOS.SENTADILLA);

    motor.procesar(crearFrameConAngulo(170, 24, 26, 28)); // Reposo
    motor.procesar(crearFrameConAngulo(90, 24, 26, 28));  // Fase activa
    const estadoFinal = motor.procesar(crearFrameConAngulo(165, 24, 26, 28)); // Vuelve a reposo (>= 160°)

    expect(estadoFinal.repeticiones).toBe(1);
    expect(estadoFinal.completado).toBe(false);
  });

  it("ignora el frame si alguna articulación tiene visibilidad menor a 0.5", () => {
    const motor = new MotorRepeticiones(CATALOGO_EJERCICIOS.SENTADILLA);

    motor.procesar(crearFrameConAngulo(170, 24, 26, 28, 0.9));
    motor.procesar(crearFrameConAngulo(90, 24, 26, 28, 0.3)); // Punto tapado / fuera de cuadro
    const estado = motor.procesar(crearFrameConAngulo(165, 24, 26, 28, 0.9));

    expect(estado.repeticiones).toBe(0);
    expect(estado.completado).toBe(false);
  });

  it("marca completado = true al alcanzar el objetivo de la serie", () => {
    const motor = new MotorRepeticiones({
      articulaciones: [24, 26, 28],
      anguloActivo: 95,
      anguloReposo: 160,
      niveles: {
        FACIL: 2,
      }
    });

    // Repetición 1
    motor.procesar(crearFrameConAngulo(170, 24, 26, 28, 0.9));
    motor.procesar(crearFrameConAngulo(90, 24, 26, 28, 0.9));
    motor.procesar(crearFrameConAngulo(165, 24, 26, 28, 0.9));

    // Repetición 2
    motor.procesar(crearFrameConAngulo(88, 24, 26, 28, 0.9));
    const estado = motor.procesar(crearFrameConAngulo(170, 24, 26, 28, 0.9));

    expect(estado.repeticiones).toBe(2);
    expect(estado.completado).toBe(true);
  });

  it("resetea el contador y la fase de esfuerzo al reiniciar", () => {
    const motor = new MotorRepeticiones(CATALOGO_EJERCICIOS.SENTADILLA);

    // Hace 1 repetición y queda agachado a mitad de la segunda
    motor.procesar(crearFrameConAngulo(170, 24, 26, 28));
    motor.procesar(crearFrameConAngulo(90, 24, 26, 28));
    motor.procesar(crearFrameConAngulo(165, 24, 26, 28));
    motor.procesar(crearFrameConAngulo(90, 24, 26, 28));

    motor.reiniciar();

    // Al pararse después de reiniciar no debe contar la repetición interrumpida
    const estado = motor.procesar(crearFrameConAngulo(165, 24, 26, 28));
    expect(estado.repeticiones).toBe(0);
    expect(estado.completado).toBe(false);
  });
});
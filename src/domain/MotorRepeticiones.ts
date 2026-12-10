import { calcularAngulo3D, Landmark3D } from "../utils/poseMath";

export type Dificultad = 'FACIL';

export interface Ejercicio {
  articulaciones: readonly [number, number, number];
  anguloActivo: number;
  anguloReposo: number;
  niveles: Record<Dificultad, number>;
}

export const CATALOGO_EJERCICIOS = {
  SENTADILLA: {
    articulaciones: [24, 26, 28],
    anguloActivo: 95,
    anguloReposo: 160,
    niveles: {
      FACIL: 10,
    },
  },
} as const satisfies Record<string, Ejercicio>;

export class MotorRepeticiones {
  private repeticiones = 0;
  private enFaseEsfuerzo = false;

  constructor(private config: Ejercicio) {}

  public configurar(nuevaConfig: Ejercicio): void {
    this.config = nuevaConfig;
    this.reiniciar();
  }

  public reiniciar(): void {
    this.repeticiones = 0;
    this.enFaseEsfuerzo = false;
  }

  public procesar(landmarks: Landmark3D[]): { repeticiones: number; completado: boolean } {
    return {
      repeticiones: this.repeticiones,
      completado: this.repeticiones >= this.config.niveles['FACIL'],
    };
  }
}


import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  ToastController,
  LoadingController,
} from '@ionic/angular';

import {
  Camera,
  CameraResultType,
  CameraSource,
} from '@capacitor/camera';

import { ApiService } from '../../services/api.service';

// VALIDAR QUE LA FECHA NO SEA FUTURA
function fechaNoFutura(
  control: AbstractControl
): ValidationErrors | null {

  if (!control.value) return null;

  const fechaIngresada = new Date(`${control.value}T00:00:00`);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return fechaIngresada > hoy
    ? { fechaFutura: true }
    : null;
}

@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonInput,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonTextarea,
  ],
})
export class NuevoGastoPage {

  gastoForm: FormGroup;

  fotoRecibo: string | null = null;
  mensajeFoto = '';

  categorias = [
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros',
  ];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {

    this.gastoForm = this.fb.group({

      descripcion: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
      ]],

      monto: ['', [
        Validators.required,
        Validators.min(0.01),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ]],

      categoria: ['', Validators.required],

      fecha: ['', [
        Validators.required,
        fechaNoFutura,
      ]],

      nota: ['', Validators.maxLength(150)],

    });

    // LA NOTA ES OBLIGATORIA SI LA CATEGORÍA ES OTROS
    this.gastoForm.get('categoria')?.valueChanges.subscribe(
      (categoria) => {

        const nota = this.gastoForm.get('nota');

        if (categoria === 'Otros') {

          nota?.setValidators([
            Validators.required,
            Validators.maxLength(150),
          ]);

        } else {

          nota?.setValidators([
            Validators.maxLength(150),
          ]);

        }

        nota?.updateValueAndValidity();
      }
    );
  }

  // VERIFICAR SI NECESITA FOTOGRAFÍA
  get requiereFoto(): boolean {
    return Number(this.gastoForm.get('monto')?.value) >= 100;
  }

  // VERIFICAR SI EL FORMULARIO ES VÁLIDO
  get formularioInvalido(): boolean {

    return this.gastoForm.invalid ||
      (this.requiereFoto && !this.fotoRecibo);

  }

  // ABRIR CÁMARA Y CAPTURAR RECIBO
  async tomarFotografia(): Promise<void> {
  try {
    const fotografia = await Camera.getPhoto({
      quality: 50,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
      width: 900,
      height: 900,
    });

    this.fotoRecibo = fotografia.dataUrl ?? null;
    this.mensajeFoto = '';

  } catch (error: any) {
    console.error('Error real de la cámara:', error);

    this.mensajeFoto =
      error?.message || 'No se pudo abrir la cámara. Revisa los permisos.';
  }
}

  // ELIMINAR FOTOGRAFÍA
  eliminarFotografia(): void {

    this.fotoRecibo = null;
    this.mensajeFoto = '';

  }

  // GUARDAR GASTO EN EL BACKEND
  async guardarGasto(): Promise<void> {

    if (this.formularioInvalido) {

      this.gastoForm.markAllAsTouched();

      if (this.requiereFoto && !this.fotoRecibo) {

        this.mensajeFoto =
          'Debes fotografiar el recibo para gastos de Q100 o más.';

      }

      return;
    }

    const loading = await this.loadingController.create({

      message: 'Guardando gasto...'

    });

    await loading.present();

    // DATOS QUE SE ENVÍAN AL SERVIDOR
    const datos = {

      descripcion: this.gastoForm.value.descripcion.trim(),

      monto: Number(this.gastoForm.value.monto),

      categoria: this.gastoForm.value.categoria,

      fecha: this.gastoForm.value.fecha,

      nota: this.gastoForm.value.nota?.trim() || null,

      foto_url: this.fotoRecibo,

    };

    this.api.guardarGasto(datos).subscribe({

      // SI SE GUARDA CORRECTAMENTE
      next: async (respuesta: any) => {

        await loading.dismiss();

        await this.mostrarMensaje(
          respuesta.mensaje || 'Gasto guardado correctamente.',
          'success'
        );

        this.gastoForm.reset();

        this.fotoRecibo = null;

        this.mensajeFoto = '';

        this.router.navigate(['/gastos']);

      },

      // SI OCURRE UN ERROR
      error: async (error) => {

        await loading.dismiss();

        console.error('Error al guardar gasto:', error);

        const mensaje =
          error.error?.mensaje ||
          error.message ||
          'No se pudo guardar el gasto.';

        await this.mostrarMensaje(mensaje, 'danger');

      }

    });
  }

  // MOSTRAR MENSAJES
  async mostrarMensaje(
    mensaje: string,
    color: 'success' | 'danger' | 'warning'
  ): Promise<void> {

    const toast = await this.toastController.create({

      message: mensaje,
      duration: 3000,
      position: 'bottom',
      color

    });

    await toast.present();

  }

}

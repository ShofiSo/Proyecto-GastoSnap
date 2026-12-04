
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  IonContent,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  ToastController,
  LoadingController
} from '@ionic/angular';

import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonButton,
    IonInput,
    IonItem,
    IonLabel
  ],
})
export class RegistroPage {

  nombre = '';
  correo = '';
  carnet = '';
  contrasena = '';
  confirmarContrasena = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  async registrarUsuario(): Promise<void> {

    if (
      !this.nombre.trim() ||
      !this.correo.trim() ||
      !this.carnet.trim() ||
      !this.contrasena ||
      !this.confirmarContrasena
    ) {
      await this.mostrarMensaje('Completa todos los campos.', 'warning');
      return;
    }

    if (this.contrasena.length < 6) {
      await this.mostrarMensaje(
        'La contraseña debe tener al menos 6 caracteres.',
        'warning'
      );
      return;
    }

    if (this.contrasena !== this.confirmarContrasena) {
      await this.mostrarMensaje(
        'Las contraseñas no coinciden.',
        'warning'
      );
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Creando tu cuenta...'
    });

    await loading.present();

    const datos = {
      nombre: this.nombre.trim(),
      correo: this.correo.trim().toLowerCase(),
      carnet: this.carnet.trim(),
      contrasena: this.contrasena
    };

    this.api.registrar(datos).subscribe({
      next: async (respuesta: any) => {

        await loading.dismiss();

        try {
          await this.api.guardarSesion(
            respuesta.token,
            respuesta.usuario
          );

          await this.mostrarMensaje(
            '¡Tu cuenta fue creada correctamente!',
            'success'
          );

          this.router.navigate(['/gastos']);

        } catch (error) {
          console.error('Error al guardar la sesión:', error);
          await this.mostrarMensaje(
            'Tu cuenta se creó, pero no se pudo guardar la sesión. Inicia sesión.',
            'warning'
          );
          this.router.navigate(['/login']);
        }
      },

      error: async (error) => {

        await loading.dismiss();

        console.error('Error en el registro:', error);

     const mensaje =
  error.error?.mensaje ||
  `Error HTTP ${error.status}: ${error.message}`;

        await this.mostrarMensaje(mensaje, 'danger');
      }
    });
  }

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

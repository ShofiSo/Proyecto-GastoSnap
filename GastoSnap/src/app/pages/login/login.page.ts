
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  ToastController,
  LoadingController
} from '@ionic/angular';

import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonInput,
    IonItem,
    IonLabel
  ],
})
export class LoginPage {

  correo = '';
  contrasena = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  async iniciarSesion(): Promise<void> {

    if (!this.correo.trim() || !this.contrasena) {
      await this.mostrarMensaje(
        'Ingresa tu correo y contraseña.',
        'warning'
      );
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...'
    });

    await loading.present();

    const datos = {
      correo: this.correo.trim().toLowerCase(),
      contrasena: this.contrasena
    };

    this.api.login(datos).subscribe({
      next: async (respuesta: any) => {

        await loading.dismiss();

        try {
          await this.api.guardarSesion(
            respuesta.token,
            respuesta.usuario
          );

          await this.mostrarMensaje(
            '¡Bienvenida a GastoSnap!',
            'success'
          );

          this.router.navigate(['/gastos']);

        } catch (error) {
          console.error('Error guardando sesión:', error);

          await this.mostrarMensaje(
            'No se pudo guardar la sesión.',
            'danger'
          );
        }
      },

      error: async (error) => {
        await loading.dismiss();

        console.error('Error en el inicio de sesión:', error);

        const mensaje =
          error.error?.mensaje ||
          'No se pudo iniciar sesión. Verifica tu conexión.';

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

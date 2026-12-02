
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
} from '@ionic/angular';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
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
    IonLabel,
  ],
})
export class RegistroPage {
  nombre = '';
  correo = '';
  contrasena = '';
  confirmarContrasena = '';

  registrarUsuario(): void {
    if (this.contrasena !== this.confirmarContrasena) {
      return;
    }

    // Motor con back
    console.log('Datos del registro:', {
      nombre: this.nombre,
      correo: this.correo,
    });
  }
}


import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  AlertController,
  ToastController,
  LoadingController,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonChip,
  IonFab,
  IonFabButton,
  IonSelect,
  IonSelectOption,
  IonLabel,
  IonButton
} from '@ionic/angular';

import { ApiService } from '../../services/api.service';

interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
  nota?: string;
  foto?: string;
}

@Component({
  selector: 'app-gastos',
  templateUrl: './gastos.page.html',
  styleUrls: ['./gastos.page.scss'],
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonChip,
    IonFab,
    IonFabButton,
    IonSelect,
    IonSelectOption,
    IonLabel,
    IonButton
  ],
})
export class GastosPage {
  nombreUsuario = 'Usuario';
  carnetUltimosDigitos = '0000';

  filtroCategoria = 'Todas';
  cargando = false;

  categorias = [
    'Todas',
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros',
  ];

  gastos: Gasto[] = [];

  constructor(
    private api: ApiService,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  // Se ejecuta cada vez que se entra a la pantalla
  ionViewWillEnter(): void {
    this.cargarUsuario();
    this.cargarGastos();
  }

  async cargarUsuario(): Promise<void> {
    try {
      const usuario = await this.api.obtenerUsuario();

      if (usuario) {
        this.nombreUsuario = usuario.nombre || 'Usuario';

        const carnet = String(usuario.carnet || '');
        this.carnetUltimosDigitos = carnet.slice(-4);
      }
    } catch (error) {
      console.error('No se pudo recuperar el usuario:', error);
    }
  }

  async cargarGastos(): Promise<void> {
    this.cargando = true;

    this.api.obtenerGastos().subscribe({
      next: (respuesta: any) => {
        this.gastos = (respuesta.gastos || []).map((gasto: any) => ({
          id: gasto.id_gasto,
          descripcion: gasto.descripcion,
          monto: Number(gasto.monto),
          categoria: gasto.categoria,
          fecha: gasto.fecha,
          nota: gasto.nota,
          foto: gasto.foto_url
        }));

        this.cargando = false;
      },
      error: async (error) => {
        console.error('Error al cargar gastos:', error);
        this.cargando = false;

        const toast = await this.toastController.create({
          message: error.error?.mensaje || 'No se pudieron cargar los gastos. Comprueba tu sesión.',
          duration: 3000,
          color: 'danger'
        });

        await toast.present();
      }
    });
  }

  get gastosFiltrados(): Gasto[] {
    if (this.filtroCategoria === 'Todas') {
      return this.gastos;
    }

    return this.gastos.filter(
      gasto => gasto.categoria === this.filtroCategoria
    );
  }

  get totalGastos(): number {
    return this.gastosFiltrados.reduce(
      (total, gasto) => total + gasto.monto,
      0
    );
  }

  async confirmarEliminacion(gasto: Gasto): Promise<void> {
    const alerta = await this.alertController.create({
      header: 'Eliminar gasto',
      message: `¿Estás segura de que deseas eliminar "${gasto.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarGasto(gasto.id);
          }
        }
      ]
    });

    await alerta.present();
  }

  async eliminarGasto(id: number): Promise<void> {
    this.api.eliminarGasto(id).subscribe({
      next: async (respuesta: any) => {
        this.gastos = this.gastos.filter(gasto => gasto.id !== id);

        const toast = await this.toastController.create({
          message: respuesta.mensaje || 'Gasto eliminado',
          duration: 2000,
          color: 'success'
        });

        await toast.present();
      },
      error: async (error) => {
        console.error('Error al eliminar gasto:', error);

        const toast = await this.toastController.create({
          message: error.error?.mensaje || 'No se pudo eliminar el gasto',
          duration: 3000,
          color: 'danger'
        });

        await toast.present();
      }
    });
  }
}

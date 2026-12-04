
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonChip,
  IonFab,
  IonFabButton,
  IonSelect,
  IonSelectOption,
  IonLabel,
  IonButton
} from '@ionic/angular';

interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
  foto?: string;
}

@Component({
  selector: 'app-gastos',
  templateUrl: './gastos.page.html',
  styleUrls: ['./gastos.page.scss'],
  imports: [
    CommonModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonChip,
    IonFab,
    IonFabButton,
    IonSelect,
    IonButton,
    IonSelectOption,
    IonLabel,
    FormsModule,

  ],
})
export class GastosPage {
  nombreUsuario = 'Usuario';
  carnetUltimosDigitos = '0000';

  filtroCategoria = 'Todas';

  categorias = [
    'Todas',
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros',
  ];

  gastos: Gasto[] = [
    {
      id: 1,
      descripcion: 'Compra de supermercado',
      monto: 250,
      categoria: 'Alimentación',
      fecha: '2026-12-01',
    },
    {
      id: 2,
      descripcion: 'Pasaje de transporte',
      monto: 15,
      categoria: 'Transporte',
      fecha: '2026-12-02',
    },
    {
      id: 3,
      descripcion: 'Pago de internet',
      monto: 180,
      categoria: 'Servicios',
      fecha: '2026-12-03',
    },
  ];

  constructor(private alertController: AlertController) {}

  get gastosFiltrados(): Gasto[] {
    if (this.filtroCategoria === 'Todas') {
      return this.gastos;
    }

    return this.gastos.filter(
      gasto => gasto.categoria === this.filtroCategoria,
    );
  }

  get totalGastos(): number {
    return this.gastosFiltrados.reduce(
      (total, gasto) => total + gasto.monto,
      0,
    );
  }

  async confirmarEliminacion(gasto: Gasto): Promise<void> {
    const alerta = await this.alertController.create({
      header: 'Eliminar gasto',
      message: `¿Estás segura de que deseas eliminar "${gasto.descripcion}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.gastos = this.gastos.filter(
              elemento => elemento.id !== gasto.id,
            );
          },
        },
      ],
    });

    await alerta.present();
  }
}

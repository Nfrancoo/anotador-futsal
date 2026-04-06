import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { DatabaseService } from '../services/database';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class HomePage implements OnInit {
  partidos: any[] = [];

  constructor(
    private database: DatabaseService,
    private alertController: AlertController,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.cargarPartidos();
  }

  async cargarPartidos() {
    this.partidos = await this.database.listarPartidos() || [];
  }

  async mostrarAlertaPartido() {
    const alert = await this.alertController.create({
      header: 'Nuevo Partido',
      subHeader: 'Datos del encuentro',
      inputs: [
        { name: 'rival', type: 'text', placeholder: 'Equipo Rival (Ej: Boca Juniors)' },
        { name: 'fecha_torneo', type: 'text', placeholder: 'Fecha N° (Ej: Fecha 1)' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Crear',
          handler: async (data) => {
            if (data.rival) {
              const nuevoPartido = {
                rival: data.rival,
                fecha_torneo: data.fecha_torneo || 'Amistoso',
                fecha_creacion: new Date().toISOString(),
                estado: 'pendiente'
              };
              await this.database.agregarPartido(nuevoPartido);
              await this.cargarPartidos(); 
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async mostrarAlertaJugador() {
    const alert = await this.alertController.create({
      header: 'Paso 1: Datos del Jugador',
      inputs: [
        { name: 'jugador', type: 'text', placeholder: 'Nombre y Apellido' },
        { name: 'numero', type: 'number', placeholder: 'Número de camiseta' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { 
          text: 'Siguiente',
          handler: (data) => {
            if (data.jugador) {
              this.mostrarAlertaPosicion(data);
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async mostrarAlertaPosicion(datosJugador: any) {
    const alert = await this.alertController.create({
      header: 'Paso 2: Elegir Posición',
      inputs: [
        { label: 'Portero', type: 'radio', value: 'portero' },
        { label: 'Cierre', type: 'radio', value: 'cierre' },
        { label: 'Ala', type: 'radio', value: 'ala' },
        { label: 'Pívot', type: 'radio', value: 'pívot' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: async (posicionSeleccionada) => {
            const pos = posicionSeleccionada || 'ala'; 

            const nuevoJugador = { 
              jugador: datosJugador.jugador, 
              numero: datosJugador.numero || null, 
              posicion: pos,
              
              faltas_realizadas: 0,
              faltas_recibidas: 0,
              goles: 0,
              remate_arco: 0,
              remate_desviado: 0,
              pelota_recuperada: 0,
              pelota_perdida: 0
            };
            
            await this.database.agregarJugador(nuevoJugador);
          }
        }
      ]
    });
    await alert.present();
  }

  irAlAnotador(partido: any) {
    this.router.navigate(['/convocatoria'], { queryParams: { partidoId: partido.id, rival: partido.rival } });
  }
}
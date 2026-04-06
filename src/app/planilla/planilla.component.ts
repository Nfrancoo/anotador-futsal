import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { DatabaseService } from '../services/database';

@Component({
  selector: 'app-planilla',
  templateUrl: './planilla.component.html',
  styleUrls: ['./planilla.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class PlanillaComponent implements OnInit {
  jugadores: any[] = [];
  jugadorSeleccionado: any = null;
  partidoId: number = 0; 

  flagTiempo: boolean = false;
  marcador = { modelo: 0, rival: 0 };

  // Estadísticas globales del equipo (para los cartelitos de arriba)
  estadisticasEquipo = {
    t1: { goles: 0, faltas: 0 },
    t2: { goles: 0, faltas: 0 }
  };

  moldeEstadisticas = {
    t1: { goles: 0, faltas: 0, rematesArco: 0, rematesDesviados: 0, recuperadas: 0, perdidas: 0, golesContra: 0 },
    t2: { goles: 0, faltas: 0, rematesArco: 0, rematesDesviados: 0, recuperadas: 0, perdidas: 0, golesContra: 0 }
  };

  constructor(
    private database: DatabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.partidoId = Number(params['partidoId']);
    });

    // 1. Recibimos los datos que vienen de la Convocatoria
    const navegacion = this.router.getCurrentNavigation();
    if (navegacion?.extras.state) {
      this.jugadores = navegacion.extras.state['citados'] || [];
      
      // Si había un marcador previo guardado, lo restauramos!
      if (navegacion.extras.state['marcador']) {
        this.marcador = navegacion.extras.state['marcador'];
      }
    } else {
      this.jugadores = await this.database.listarJugadores() || [];
    }

    // 2. Si alguno no tiene estadísticas (porque lo acabás de agregar a la convocatoria), se las creamos en 0
    this.jugadores.forEach(jugador => {
      if (!jugador.estadisticas) {
        jugador.estadisticas = JSON.parse(JSON.stringify(this.moldeEstadisticas));
      }
    });

    // 3. Recalculamos los numeritos globales de arriba por si ya había goles
    this.recalcularTotales();
  }

  // Función que suma las estadísticas de todos los jugadores para los "mini-stats"
  recalcularTotales() {
    this.estadisticasEquipo = {
      t1: { goles: 0, faltas: 0 },
      t2: { goles: 0, faltas: 0 }
    };

    this.jugadores.forEach(j => {
      if (j.estadisticas) {
        this.estadisticasEquipo.t1.goles += j.estadisticas.t1.goles;
        this.estadisticasEquipo.t1.faltas += j.estadisticas.t1.faltas;
        this.estadisticasEquipo.t2.goles += j.estadisticas.t2.goles;
        this.estadisticasEquipo.t2.faltas += j.estadisticas.t2.faltas;
      }
    });
  }

  seleccionarJugador(jugador: any) {
    this.jugadorSeleccionado = jugador;
  }

  registrarAccion(accion: keyof typeof this.moldeEstadisticas.t1) {
    if (!this.jugadorSeleccionado) {
      alert('¡Seleccioná un jugador de la lista izquierda primero!');
      return;
    }

    const tiempo = this.flagTiempo ? 't2' : 't1';
    
    // Sumamos al jugador individual
    this.jugadorSeleccionado.estadisticas[tiempo][accion]++;
    
    // Sumamos a las estadísticas globales del equipo
    if (accion === 'goles') {
      this.marcador.modelo++;
      this.estadisticasEquipo[tiempo].goles++;
    } else if (accion === 'faltas') {
      this.estadisticasEquipo[tiempo].faltas++;
    }
  }

  cambiarTiempo(event: any) {
    this.flagTiempo = event.detail.value === 't2';
  }

  registrarGolRival() {
    this.marcador.rival++;
  }
  
  async guardarYSalir() {
    const datosDelPartido = {
      marcadorFinal: this.marcador,
      rendimientoJugadores: this.jugadores 
    };

    await this.database.guardarEstadisticasPartido(this.partidoId, datosDelPartido);
    this.router.navigate(['/home']);
  }
}
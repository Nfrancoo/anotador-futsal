import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { DatabaseService } from '../services/database';

@Component({
  selector: 'app-convocatoria',
  templateUrl: './convocatoria.component.html',
  styleUrls: ['./convocatoria.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ConvocatoriaPage implements OnInit {
  
  partidoId: number= 0;
  rival: string = '';
  marcadorPrevio: any = { modelo: 0, rival: 0 };
  
  // Agrupamos a los jugadores por posición
  plantel = {
    arqueros: [] as any[],
    cierres: [] as any[],
    alas: [] as any[],
    pivots: [] as any[]
  };

  constructor(
    private database: DatabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.partidoId = Number(params['partidoId']); 
      this.rival = params['rival'];
    });

    await this.cargarPlantel();
  }

  toggleJugador(jugador: any, event: any) {
    jugador.citado = event.detail.checked;
  }

 async cargarPlantel() {
    const todosLosJugadores = await this.database.listarJugadores() || [];
    
    // 1. Buscamos a ver si este partido ya tenía datos guardados
    const partidoGuardado = await this.database.obtenerPartido(this.partidoId);
    let jugadoresPrevios: any[] = [];

    if (partidoGuardado && partidoGuardado.estadisticas_jugadores) {
      // Si hay datos, los rescatamos
      jugadoresPrevios = partidoGuardado.estadisticas_jugadores.rendimientoJugadores || [];
      this.marcadorPrevio = partidoGuardado.estadisticas_jugadores.marcadorFinal || { modelo: 0, rival: 0 };
    }

    todosLosJugadores.forEach(jugador => {
      // 2. Nos fijamos si el jugador actual estaba en el JSON guardado
      const previo = jugadoresPrevios.find(j => j.id === jugador.id);

      if (previo) {
        // ¡Lo encontramos! Lo dejamos tildado y le inyectamos sus stats
        jugador.citado = true;
        jugador.estadisticas = previo.estadisticas; 
      } else {
        // Es nuevo o no lo habías citado
        jugador.citado = false;
      }

      // 3. Lo mandamos a su posición correspondiente
      const pos = jugador.posicion?.toLowerCase();
      if (pos === 'portero') this.plantel.arqueros.push(jugador);
      else if (pos === 'cierre') this.plantel.cierres.push(jugador);
      else if (pos === 'ala') this.plantel.alas.push(jugador);
      else if (pos === 'pívot' || pos === 'pivot') this.plantel.pivots.push(jugador);
      else this.plantel.alas.push(jugador); 
    });
  }

  async confirmarConvocatoria() {
    const todosJuntos = [
      ...this.plantel.arqueros,
      ...this.plantel.cierres,
      ...this.plantel.alas,
      ...this.plantel.pivots
    ];
    
    const convocados = todosJuntos.filter(j => j.citado === true);

    if (convocados.length === 0) {
      alert('¡Tenés que seleccionar al menos un jugador!');
      return; 
    }

    // Navegamos al Anotador pasándole los citados Y el marcador recuperado
    this.router.navigate(['/planilla'], { 
      queryParams: { partidoId: this.partidoId, rival: this.rival },
      state: { citados: convocados, marcador: this.marcadorPrevio } 
    });
  }
}
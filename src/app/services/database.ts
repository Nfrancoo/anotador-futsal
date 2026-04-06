import { inject, Injectable } from '@angular/core';
import {createClient, SupabaseClient} from '@supabase/supabase-js';

import { SuprabaseService } from './supabase';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {

  sb = inject(SuprabaseService)

  constructor() {  
   

  }

  //Jugadores 

  async listarJugadores(){
      const {data, error} = await (await this.sb.supabase.from('PlanillaTotal').select())
      console.log(data, error)
      return data;
    }

  async agregarJugador(jugador: any) {
    const { data, error } = await this.sb.supabase.from('PlanillaTotal').insert(jugador);
    if (error) console.error('Error al crear jugador:', error);
    return { data, error };
  }

  //Partidos

  async listarPartidos() {
    const { data, error } = await this.sb.supabase.from('Partidos').select();
    if (error) console.error('Error al cargar partidos:', error);
    return data;
  }

  async agregarPartido(partido: any) {
  
    const { data, error } = await this.sb.supabase.from('Partidos').insert(partido);
    if (error) console.error('Error al crear partido:', error);
    return { data, error };
  }

  async eliminarPartido(id: number) {
    const { data, error } = await this.sb.supabase.from('Partidos').delete().eq('id', id);
    if (error) console.error('Error al eliminar partido:', error);
    return { data, error };
  }

  async guardarCitados(partidoId: number, citados: any[]) {
    const { data, error } = await this.sb.supabase
      .from('Partidos')
      .update({ jugadores_citados: citados })
      .eq('id', partidoId);
      
    if (error) {
      console.error('Error al guardar los jugadores citados:', error);
    }
    return { data, error };
  }

  async guardarEstadisticasPartido(partidoId: number, estadisticas: any) {
    const { data, error } = await this.sb.supabase
      .from('Partidos')
      .update({ estadisticas_jugadores: estadisticas })
      .eq('id', partidoId);
      
    if (error) {
      console.error('Error al guardar las estadísticas del partido:', error);
    }
    return { data, error };
  }

  async obtenerPartido(id: number) {
    const { data, error } = await this.sb.supabase
      .from('Partidos')
      .select('*')
      .eq('id', id)
      .single(); // .single() trae un solo objeto en vez de un array
      
    if (error) console.error('Error al cargar el partido:', error);
    return data;
  }

}
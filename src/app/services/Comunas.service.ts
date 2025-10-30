import { Injectable } from '@angular/core';
import PocketBase from 'pocketbase';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ComunasRecord {
  id: string;
  nombre: string;
  active: boolean;
  codigo?: string;
}

@Injectable({ providedIn: 'root' })
export class ComunasService {
  private pb = new PocketBase('https://db.buckapi.site:8020');
  private comunas$ = new BehaviorSubject<ComunasRecord[]>([]);
  private subscribed = false;

  /** Observable público para los componentes */
  watchAll(): Observable<ComunasRecord[]> {
    if (!this.subscribed) {
      this.subscribed = true;
      this.reloadAll();
      this.startRealtime();
    }
    return this.comunas$.asObservable();
  }

  /** Cargar todos los registros */
  async reloadAll() {
    try {
      console.log('📡 Cargando comunas desde PocketBase...');
      const res = await this.pb.collection('comunasBickes').getFullList<ComunasRecord>({
        sort: '+nombre',
      });
      console.log('Comunas recibidas:', res);
      this.comunas$.next(res);
    } catch (err) {
      console.error('Error cargando comunas:', err);
    }
  }

  /** Escucha realtime */
  private startRealtime() {
    console.log('👂 Suscribiendo a realtime comunasBickes...');
    this.pb.collection('comunasBickes').subscribe('*', (e) => {
      console.log(' Evento realtime recibido:', e.action, e.record);
      this.reloadAll(); // recarga tras cada cambio
    });
  }

  async crear(nombre: string) {
    console.log('🆕 Creando comuna', nombre);
    await this.pb.collection('comunasBickes').create({ nombre, active: true });
    await this.reloadAll();
  }

  async toggleActive(id: string, active: boolean) {
  const nuevoEstado = !active; // 👈 invertir el valor antes de enviarlo
  console.log('♻️ Cambiando estado', id, '→', nuevoEstado);
  await this.pb.collection('comunasBickes').update(id, { active: nuevoEstado });
  await this.reloadAll();
}


  async eliminar(id: string) {
    console.log('🗑️ Eliminando comuna', id);
    await this.pb.collection('comunasBickes').delete(id);
    await this.reloadAll();
  }
  
  
}

import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import PocketBase, { RecordModel } from 'pocketbase';

export interface RepartidorRecord extends RecordModel {
  nombre?: string;  
  telefono?: number;
  zona?: string;
  activo?: boolean;
  disponible?: boolean;
  comprobante_url?: string;
}

export interface RepartidorView extends RepartidorRecord {
  fotoUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class RepartidoresService implements OnDestroy {
  private pb = new PocketBase('https://db.buckapi.site:8020');
  private repartidoresMap = new Map<string, RepartidorView>();
  private repartidores$ = new BehaviorSubject<RepartidorView[]>([]);
  private subscribed = false;
  private perPage = 50;
  private lastTotalPages = 1;

  private detailSubs = new Map<string, () => void>();
  private detailStreams = new Map<string, BehaviorSubject<RepartidorView | null>>();

  /** 🔄 Observable de todos los repartidores (sin filtros) */
  watchAll(): Observable<RepartidorView[]> {
    if (!this.subscribed) this.startRealtime();
    if (this.repartidoresMap.size === 0) this.reloadAll();
    return this.repartidores$.asObservable();
  }

  /** 🚀 Carga inicial */
  async reloadAll() {
    try {
      this.repartidoresMap.clear();
      const res = await this.pb.collection('repartidoresBickes').getList<RepartidorRecord>(1, this.perPage, {
        sort: '-created',
        fields: 'id,nombre,telefono,zona,activo,disponible,comprobante_url,collectionId,collectionName,updated'
      });
      this.ingest(res.items);
      this.emit();
      this.lastTotalPages = res.totalPages;
    } catch (err) {
      console.error('Error cargando repartidores:', err);
    }
  }

  /** ➕ Crear nuevo repartidor */
  async create(data: FormData | RepartidorRecord) {
    const record = await this.pb.collection('repartidoresBickes').create(data);
    this.ingest([record]);
    this.emit();
    return record;
  }

  /** ❌ Eliminar */
  async delete(id: string) {
    await this.pb.collection('repartidoresBickes').delete(id);
    this.repartidoresMap.delete(id);
    this.emit();
  }

  /** 🔔 Realtime */
  private startRealtime() {
    if (this.subscribed) return;
    this.subscribed = true;

    this.pb.collection('repartidoresBickes').subscribe('*', (e) => {
      console.log('📡 Evento realtime repartidor:', e.action);
      if (e.action === 'delete') {
        this.repartidoresMap.delete(e.record.id);
        this.emit();
        return;
      }
      this.ingest([e.record as RepartidorRecord]);
      this.emit();
    });
  }

  private stopRealtime() {
    if (!this.subscribed) return;
    this.pb.collection('repartidoresBickes').unsubscribe('*');
    this.subscribed = false;
  }

  ngOnDestroy(): void {
    this.stopRealtime();
  }

  /** 🔍 Carga por ID */
  watchById(id: string): Observable<RepartidorView | null> {
    if (!this.detailStreams.has(id)) {
      const subj = new BehaviorSubject<RepartidorView | null>(null);
      this.detailStreams.set(id, subj);

      // Carga inicial
      this.pb.collection('repartidoresBickes')
        .getOne<RepartidorRecord>(id, { fields: 'id,nombre,telefono,zona,activo,disponible,comprobante_url,updated' })
        .then((rec) => subj.next(this.toView(rec)))
        .catch(() => subj.next(null));

      // Realtime por ID
      this.pb.collection('repartidoresBickes').subscribe(id, (e) => {
        if (e.action === 'delete') {
          subj.next(null);
          return;
        }
        subj.next(this.toView(e.record as RepartidorRecord));
      });

      this.detailSubs.set(id, () => this.pb.collection('repartidoresBickes').unsubscribe(id));
    }

    return this.detailStreams.get(id)!;
  }

  unwatchById(id: string) {
    this.detailSubs.get(id)?.();
    this.detailSubs.delete(id);
    this.detailStreams.delete(id);
  }

  /** 📦 Helpers internos */
  private ingest(records: RepartidorRecord[]) {
    for (const r of records) {
      this.repartidoresMap.set(r.id, this.toView(r));
    }
  }

  private emit() {
    this.repartidores$.next(Array.from(this.repartidoresMap.values()));
  }

  private toView(r: RepartidorRecord): RepartidorView {
    const fotoUrl = r.comprobante_url
      ? this.pb.getFileUrl(r, r.comprobante_url, { thumb: '100x100' })
      : 'assets/img/users/default-user.png';
    return { ...r, fotoUrl };
  }
}

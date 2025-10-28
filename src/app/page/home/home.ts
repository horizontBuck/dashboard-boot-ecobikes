import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import PocketBase from 'pocketbase';
import Swal from 'sweetalert2';

interface Solicitud {
  id: string;
  cliente: string;
  paquete: string;
  origen: string;
  destino: string;
  costo: number;
  field: string; // estado
  fecha: string;
  comprobante_url?: string;
  expand?: any;
}
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  // 📊 métricas
  totalActivos = 0;
  totalCompletados = 0;
  totalCancelados = 0;
  totalPendientes = 0;

  solicitudes: any[] = [];
  loading = true;
  animatedActivos = 0;
  animatedCompletados = 0;
  animatedCancelados = 0;
  animatedPendientes = 0;


  private pb = new PocketBase('https://db.buckapi.site:8020');

  async ngOnInit() {
     this.loadSolicitudes().then(() => {
    this.animateCounter('animatedActivos', this.totalActivos, 1000);
    this.animateCounter('animatedCompletados', this.totalCompletados, 1000);
    this.animateCounter('animatedCancelados', this.totalCancelados, 1000);
    this.animateCounter('animatedPendientes', this.totalPendientes, 1000);
  });
  }

/*   async loadSolicitudes() {
    try {
      const records = await this.pb.collection('solicitudesBickes').getFullList<Solicitud>({
        expand: 'comprobante_url',
        sort: '-created'
      });

      this.solicitudes = records;
      console.log('Solicitudes cargadas:', this.solicitudes);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    } finally {
      this.loading = false;
    }
  } */
  async loadSolicitudes() {
    try {
      /* const records = await this.pb.collection('solicitudesBickes').getFullList({
        sort: '-created',
      }); */
      const records = await this.pb.collection('solicitudesBickes').getFullList({
  expand: 'comprobante_url',
  sort: '-created',
});


      this.solicitudes = records;
      
      // 🧮 calcular métricas
      this.totalActivos = records.filter(r =>
        ['pagado', 'en_ruta'].includes(r['field'])
      ).length;

      this.totalCompletados = records.filter(r =>
        ['finalizado'].includes(r['field'])
      ).length;

      this.totalCancelados = records.filter(r =>
        ['cancelado'].includes(r['field'])
      ).length;

      this.totalPendientes = records.filter(r =>
        ['pendiente_confirmacion'].includes(r['field'])
      ).length;

      console.log('📊 Métricas:', {
        activos: this.totalActivos,
        completados: this.totalCompletados,
        cancelados: this.totalCancelados,
        pendientes: this.totalPendientes
      });
    } catch (error) {
      console.error('Error cargando métricas:', error);
    } finally {
      this.loading = false;
    }
  }


  getImageUrl(record: Solicitud): string {
    if (record.expand?.comprobante_url?.image) {
      const file = record.expand.comprobante_url.image;
      const id = record.expand.comprobante_url.id;
      return `https://db.buckapi.site:8020/api/files/images/${id}/${file}`;
    }
    return 'assets/img/products/stock-img-03.png'; // imagen por defecto
  }

  getEstadoColor(estado: string): string {
    const colores: any = {
      pendiente_confirmacion: 'badge bg-warning text-dark',
      pagado: 'badge bg-info text-dark',
      en_ruta: 'badge bg-primary',
      finalizado: 'badge bg-success',
      cancelado: 'badge bg-danger'
    };
    return colores[estado] || 'badge bg-secondary';
  }

  deleteSolicitud(id: string) {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'No podrás revertir esto!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarlo'
    }).then((result) => {
      if (result.isConfirmed) {
        this.pb.collection('solicitudesBickes').delete(id)
          .then(() => {
            this.solicitudes = this.solicitudes.filter(s => s.id !== id);
          })
          .catch(err => console.error('Error eliminando solicitud:', err));
      }
    });
  }

  // 🔢 función para animar el conteo
animateCounter(property: keyof this, target: number, duration: number = 1000) {
  const start = 0;
  const range = target - start;
  const startTime = performance.now();

  const step = (currentTime: number) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    (this as any)[property] = Math.floor(start + range * progress);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
}

}

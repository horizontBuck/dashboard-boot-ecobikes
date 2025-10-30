import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, AsyncPipe } from '@angular/common';
import { ComunasService, ComunasRecord } from '../../services/Comunas.service';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import PocketBase from 'pocketbase';
@Component({
  selector: 'app-configuraciones',
  standalone: true,
  imports: [CommonModule, FormsModule, NgFor, AsyncPipe],
  templateUrl: './configuraciones.html'
})
export class ConfiguracionesComponent implements OnInit {
  comunas$!: Observable<ComunasRecord[]>; // 👈 declaramos pero no inicializamos aún
  pb = new PocketBase('https://db.buckapi.site:8020');
  comunas: ComunasRecord[] = [];

  nuevaComuna = '';

  constructor(private comunasService: ComunasService) {}

  ngOnInit() {
  this.comunas$ = this.comunasService.watchAll();
  }

  async agregarComuna() {
    if (!this.nuevaComuna.trim()) {
      Swal.fire('Campo vacío', 'Debes ingresar el nombre de la comuna', 'warning');
      return;
    }

    try {
      await this.comunasService.crear(this.nuevaComuna.trim());
      this.nuevaComuna = '';
      Swal.fire('Comuna agregada', 'La comuna fue registrada correctamente', 'success');
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo crear la comuna', 'error');
    }
  }
async toggleActive(id: string, active: boolean) {
  await this.comunasService.toggleActive(id, active);
}



  async eliminarComuna(c: ComunasRecord) {
    Swal.fire({
      title: `¿Eliminar ${c.nombre}?`,
      text: 'Esta acción no se puede revertir',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (r) => {
      if (r.isConfirmed) {
        try {
          await this.comunasService.eliminar(c.id);
          Swal.fire('Eliminada', 'Comuna eliminada correctamente', 'success');
        } catch (err) {
          Swal.fire('Error', 'No se pudo eliminar la comuna', 'error');
        }
      }
    });
  }
}

import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import PocketBase from 'pocketbase';
import { CommonModule,  AsyncPipe, NgFor } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RepartidoresService, RepartidorView } from '../../services/repartidor.service';
import { Observable } from 'rxjs';
import { ComunasRecord, ComunasService } from '../../services/Comunas.service';

@Component({
  selector: 'app-repartidores',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgFor, AsyncPipe],
  templateUrl: './repartidores.html',
  styleUrls: ['./repartidores.scss']
})
export class Repartidores implements OnInit {
    private pb = new PocketBase('https://db.buckapi.site:8020');
    repartidores$!: Observable<RepartidorView[]>; // 👈 declaramos pero no inicializamos aún
    selectedRepartidor: RepartidorView | null = null;
zonas$!: Observable<ComunasRecord[]>;

  nuevoRepartidor = {
  nombre: '',     
    telefono: '',
    zona: '',
    activo: true,
    disponible: true,
  };

  editar(r: RepartidorView) {
    this.selectedRepartidor = { ...r };
    this.nuevoRepartidor.nombre = r.nombre || '';
    this.nuevoRepartidor.telefono = String(r.telefono || '');
    this.nuevoRepartidor.zona = r.zona || '';
    this.nuevoRepartidor.activo = !!r.activo;
    this.nuevoRepartidor.disponible = !!r.disponible;
  }
  selectedFile: File | null = null;

  constructor( public repartidoresService: RepartidoresService,   private zonasService: ComunasService
) { 
  }

  ngOnInit(): void {
    console.log('Repartidores component initialized');
        this.repartidores$ = this.repartidoresService.watchAll();
this.zonas$ = this.zonasService.watchAll();
  }


  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  async crearRepartidor() {
    if (!this.nuevoRepartidor.nombre || !this.nuevoRepartidor.telefono || !this.nuevoRepartidor.zona) {
      Swal.fire('Campos incompletos', 'Por favor, completa todos los campos obligatorios.', 'warning');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('nombre', this.nuevoRepartidor.nombre);
      formData.append('telefono', this.nuevoRepartidor.telefono.toString());
      formData.append('zona', this.nuevoRepartidor.zona);
      formData.append('activo', String(this.nuevoRepartidor.activo));
      formData.append('disponible', String(this.nuevoRepartidor.disponible));

      if (this.selectedFile) {
        formData.append('comprobante_url', this.selectedFile);
      }

      const record = await this.pb.collection('repartidoresBickes').create(formData);
      Swal.fire('Éxito', `Repartidor ${record['nombre']} registrado correctamente.`, 'success');
      this.resetForm();
    } catch (error: any) {
      console.error('Error creando repartidor:', error);
      Swal.fire('Error', 'Hubo un problema al registrar el repartidor.', 'error');
    }
  }

  resetForm() {
    this.nuevoRepartidor = {
      nombre: '',
      telefono: '',
      zona: '',
      activo: true,
      disponible: true,
    };
    this.selectedFile = null;
  }

  async eliminar(id: string) {
    Swal.fire({
      title: '¿Eliminar repartidor?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (res) => {
      if (res.isConfirmed) {
        await this.repartidoresService.delete(id);
        Swal.fire('Eliminado', 'El repartidor fue eliminado correctamente', 'success');
      }
    });
  }

   async guardarCambios() {
    if (!this.selectedRepartidor) return;

    const data = {
      nombre: this.nuevoRepartidor.nombre,
      telefono: Number(this.nuevoRepartidor.telefono),
      zona: this.nuevoRepartidor.zona,
      activo: this.nuevoRepartidor.activo,
      disponible: this.nuevoRepartidor.disponible,
    };

    try {
      await this.repartidoresService['pb']
        .collection('repartidoresBickes')
        .update(this.selectedRepartidor.id, data);
      Swal.fire('Actualizado', 'Repartidor actualizado correctamente', 'success');
      this.selectedRepartidor = null;
      (window as any).bootstrap.Modal.getInstance(document.getElementById('edit-user')).hide();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo actualizar el repartidor', 'error');
    }
  }

  confirmarEliminar(r: RepartidorView) {
    this.selectedRepartidor = r;
  }

  async eliminarSeleccionado() {
    if (!this.selectedRepartidor) return;
    try {
      await this.repartidoresService.delete(this.selectedRepartidor.id);
      Swal.fire('Eliminado', 'Repartidor eliminado correctamente', 'success');
      (window as any).bootstrap.Modal.getInstance(document.getElementById('delete-modal')).hide();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo eliminar', 'error');
    }
  }
}

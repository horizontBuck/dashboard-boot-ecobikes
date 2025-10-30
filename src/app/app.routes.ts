import { Routes } from '@angular/router';
import { Home } from './page/home/home';
import { Envios } from './page/envios/envios';
import { Repartidores } from './page/repartidores/repartidores';
import { ListaDistribucion } from './page/lista-distribucion/lista-distribucion';
import { Finanzas } from './page/finanzas/finanzas';
import { Reportes } from './page/reportes/reportes';
import { Clientes } from './page/clientes/clientes';
import { Notificaciones } from './page/notificaciones/notificaciones';
import { ConfiguracionesComponent } from './page/configuraciones/configuraciones';


export const routes: Routes = [
   {
    path: '',
    component: Home,
    title: 'ecobikes-admin | Inicio',
    data: {
      description: 'Gestión de ecobikes y clientes en ecobikes-admin',
      canonical: '/',
    },

  },
  {
    path: 'envios',
    component: Envios,
    title: 'ecobikes-admin | Envios',
    data: {
      description: 'Gestión de envios en ecobikes-admin',
      canonical: '/envios',
    },
  },
  {
    path: 'repartidores',
    component: Repartidores,
    title: 'ecobikes-admin | Repartidores',
    data: {
      description: 'Gestión de repartidores en ecobikes-admin',
      canonical: '/repartidores',
    },
  },
  {
    path: 'lista-distribucion',
    component: ListaDistribucion,
    title: 'ecobikes-admin | Lista de distribucion',
    data: {
      description: 'Gestión de lista de distribucion en ecobikes-admin',
      canonical: '/lista-distribucion',
    },
  },
  {
    path: 'finanzas',
    component: Finanzas,
    title: 'ecobikes-admin | Finanzas',
    data: {
      description: 'Gestión de finanzas en ecobikes-admin',
      canonical: '/finanzas',
    },
  },
  {
    path: 'reportes',
    component: Reportes,
    title: 'ecobikes-admin | Reportes',
    data: {
      description: 'Gestión de reportes en ecobikes-admin',
      canonical: '/reportes',
    },
  },
  {
    path: 'clientes',
    component: Clientes,
    title: 'ecobikes-admin | Clientes',
    data: {
      description: 'Gestión de clientes en ecobikes-admin',
      canonical: '/clientes',
    },
  },
  {
    path: 'notificaciones',
    component: Notificaciones,
    title: 'ecobikes-admin | Notificaciones',
    data: {
      description: 'Gestión de notificaciones en ecobikes-admin',
      canonical: '/notificaciones',
    },
  },
  {
    path: 'configuraciones',
    component: ConfiguracionesComponent,
    title: 'ecobikes-admin | Configuraciones',
    data: {
      description: 'Configuración del sistema en ecobikes-admin',
      canonical: '/configuraciones',
    },
  },
];

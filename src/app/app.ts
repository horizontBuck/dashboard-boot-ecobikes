import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ScriptLoaderService } from './services/script-loader.service';
import { Sidebar } from './components/sidebar/sidebar';
import { Header } from './components/header/header';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet,
    Sidebar,
    Header,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('ecobikes-admin');
    constructor(public scriptLoader: ScriptLoaderService, private router: Router) { }

navigateTo(route: string) {
  this.router.navigate([route]);
}

ngOnInit(): void {
  this.title.set('ecobikes-admin');
  
}

  async ngAfterViewInit(): Promise<void> {
    // Cargar solo los scripts necesarios para el carousel (jquery ya debería estar cargado en App)
    try {
      await this.scriptLoader.loadAll([
        { src: 'assets/js/theme-script.js' },
        { src: 'assets/js/jquery-3.7.1.min.js' },
        { src: 'assets/js/bootstrap.bundle.min.js' },
        { src: 'assets/js/feather.min.js' },
        { src: 'assets/js/jquery.slimscroll.min.js' },
        { src: 'assets/plugins/apexchart/apexcharts.min.js' },
        { src: 'assets/plugins/apexchart/chart-data.js' },
        { src: 'assets/plugins/@simonwep/pickr/pickr.es5.min.js' },
        { src: 'assets/js/theme-colorpicker.js' },
        { src: 'assets/js/script.js' }
      ]);
    } catch (error) {
      console.error('Error al cargar scripts:', error);
    }
  }

}

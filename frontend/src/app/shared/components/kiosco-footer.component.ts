import { Component } from '@angular/core';

@Component({
  selector: 'app-kiosco-footer',
  standalone: true,
  template: `
    <footer class="bg-gray-900 text-gray-400 text-center py-3 px-6">
      <p class="text-xs">
        Alcaldía de La Virginia &nbsp;|&nbsp;
        Asamblea &nbsp;|&nbsp;
        Contraloría &nbsp;|&nbsp;
        Concejo Municipal &nbsp;|&nbsp;
        Personería
      </p>
    </footer>
  `,
})
export class KioscoFooterComponent {}

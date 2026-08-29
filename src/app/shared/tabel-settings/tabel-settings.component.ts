import { Component, OnInit } from '@angular/core';
import { TabelSettingsService } from 'src/app/services/table/toogle.service';

@Component({
  selector: 'app-tabel-settings',
  templateUrl: './tabel-settings.component.html',
  styleUrls: ['./tabel-settings.component.scss']
})
export class TabelSettingsComponent implements OnInit {
 
  tabelSettings: any;

  constructor(private tabelSettingsService: TabelSettingsService) {}

  ngOnInit() {
    this.tabelSettingsService.getTabelSettings().subscribe((settings) => {
  
      this.tabelSettings = settings;
    });
  }

  toggleSwitch() {
    this.tabelSettingsService.toggleFilters();
  }
}

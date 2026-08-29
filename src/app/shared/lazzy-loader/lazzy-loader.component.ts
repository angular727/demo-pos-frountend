import { Component, OnInit } from '@angular/core';
import { LoadingService } from 'src/app/services/utilities/lazzy-loading.service';

@Component({
  selector: 'app-lazzy-loader',
  templateUrl: './lazzy-loader.component.html',
  styleUrls: ['./lazzy-loader.component.scss']
})
export class LazzyLoaderComponent implements OnInit {
  isLoading: boolean;
  progress:any

  constructor(private loadingService: LoadingService) { }
 
  ngOnInit(): void {
    this.loadingService.progress$.subscribe(progress => {
      this.progress = progress;
    });
  }

}

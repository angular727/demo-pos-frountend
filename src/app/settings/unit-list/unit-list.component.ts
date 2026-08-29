import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-unit-list',
  templateUrl: './unit-list.component.html',
  styleUrls: ['./unit-list.component.scss']
})
export class UnitListComponent implements OnInit {

  units:any
  dataLength:any
  loading: boolean = true;
  unitData:any
  constructor(private genericService:GenericService , private popupService:PopupService) { }

  ngOnInit(): void {
    this.getAllunits()
  }
  getAllunits(){
    this.genericService.getAll(apiType.unit).subscribe(
      {
        next: (data:any) => {
         this.units = data[0].units;
         this.unitData=data
         this.dataLength =this.unitData.length
         console.log(' this.dataLength' ,  data)
         this.loading = false; 
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }
     openModal(){
       const options={triggerName: TriggerNames.addUnit , message: "Add Unit"}
      this.popupService.openModal(options.triggerName , options)
      .subscribe({
        next:(res)=>{
          console.log("res is",res)
        }
      })
    }


       onEdit(action,product?){
       const options={triggerName: TriggerNames.addUnit , message: product , action:"edit"}
      this.popupService.openModal(options.triggerName , options)
      .subscribe({
        next:(res)=>{
          console.log("res is",res)
        }
      })
    }



}


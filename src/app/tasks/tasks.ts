import {Component, OnInit} from '@angular/core';
import {Task} from '../task';
import {Tasks as TasksService} from '../tasks';
import {FormsModule} from '@angular/forms';
import {forkJoin, Observable} from 'rxjs';
import {MatButton} from '@angular/material/button';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatCardModule} from '@angular/material/card';
import {DatePipe} from '@angular/common';
@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule,
    MatButton,
    MatCheckbox,
    MatFormFieldModule,
    MatInput,
    MatDatepickerModule,
    MatCardModule,
    DatePipe,
    MatButtonModule,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;

  constructor(
    private tasksService: TasksService,
  ) {
  }

  ngOnInit(): void {
    this.tasksService.index().subscribe((tasks: Task[]) => {
      this.tasks = tasks;
    });
  }
  addTask(): void {
    if (this.newTask.title === undefined) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;

    this.tasks.unshift(this.newTask);
    this.isProcessing = true;

    this.tasksService.post(this.newTask).subscribe((task: Task) => {
      this.newTask = {};
      this.isProcessing = false;
      this.ngOnInit();
    });
}
  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: err => {
        alert(err);
        this.ngOnInit();
      }
    });
  }
  archiveCompleted(): void {
    const observables: Observable<any>[] = [];
    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }

      task.archived = true;
      observables.push(this.tasksService.put(task));
    }
    forkJoin(observables).subscribe(() => {
      this.ngOnInit();
    });
  }
  canArchiveCompleted() {
    for (const task of this.tasks) {
      if (task.completed) {
        return true;
      }
    }
    return false;
  }

  canAddTask() {
    if (this.isProcessing) {
      return false;
    }

    return !!this.newTask.title;
  }
}


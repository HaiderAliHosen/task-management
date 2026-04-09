import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuditAction } from '../common/enums/audit-action.enum';
import { Role } from '../common/enums/role.enum';
import { CreateTaskDto, UpdateTaskDto, UpdateStatusDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateTaskDto, actor: User): Promise<Task> {
    const task = this.tasksRepository.create({
      title: dto.title,
      description: dto.description,
      assignedUserId: dto.assignedUserId || null,
    });
    const saved = await this.tasksRepository.save(task);

    await this.auditLogsService.create({
      actorId: actor.id,
      action: AuditAction.TASK_CREATED,
      taskId: saved.id,
      taskTitle: saved.title,
      metadata: {
        title: saved.title,
        description: saved.description,
        status: saved.status,
        assignedUserId: saved.assignedUserId,
      },
    });

    return this.findOne(saved.id);
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.find({
      relations: ['assignedUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAssignedToUser(userId: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { assignedUserId: userId },
      relations: ['assignedUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id },
      relations: ['assignedUser'],
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async update(id: string, dto: UpdateTaskDto, actor: User): Promise<Task> {
    const task = await this.findOne(id);
    const before = { ...task };

    const oldAssignedUserId = task.assignedUserId;
    const oldStatus = task.status;

    Object.assign(task, {
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.assignedUserId !== undefined && { assignedUserId: dto.assignedUserId }),
    });

    const updated = await this.tasksRepository.save(task);

    // Log general update
    await this.auditLogsService.create({
      actorId: actor.id,
      action: AuditAction.TASK_UPDATED,
      taskId: updated.id,
      taskTitle: updated.title,
      metadata: {
        before: {
          title: before.title,
          description: before.description,
          status: before.status,
          assignedUserId: before.assignedUserId,
        },
        after: {
          title: updated.title,
          description: updated.description,
          status: updated.status,
          assignedUserId: updated.assignedUserId,
        },
      },
    });

    // Log status change separately if changed
    if (dto.status && dto.status !== oldStatus) {
      await this.auditLogsService.create({
        actorId: actor.id,
        action: AuditAction.STATUS_CHANGED,
        taskId: updated.id,
        taskTitle: updated.title,
        metadata: { from: oldStatus, to: dto.status },
      });
    }

    // Log assignment change separately if changed
    if (dto.assignedUserId !== undefined && dto.assignedUserId !== oldAssignedUserId) {
      await this.auditLogsService.create({
        actorId: actor.id,
        action: AuditAction.ASSIGNMENT_CHANGED,
        taskId: updated.id,
        taskTitle: updated.title,
        metadata: { from: oldAssignedUserId, to: dto.assignedUserId },
      });
    }

    return this.findOne(updated.id);
  }

  async updateStatus(id: string, dto: UpdateStatusDto, actor: User): Promise<Task> {
    const task = await this.findOne(id);

    // Regular users can only update tasks assigned to them
    if (actor.role === Role.USER && task.assignedUserId !== actor.id) {
      throw new ForbiddenException('You can only update status of tasks assigned to you');
    }

    const oldStatus = task.status;
    task.status = dto.status;
    const updated = await this.tasksRepository.save(task);

    await this.auditLogsService.create({
      actorId: actor.id,
      action: AuditAction.STATUS_CHANGED,
      taskId: updated.id,
      taskTitle: updated.title,
      metadata: { from: oldStatus, to: dto.status },
    });

    return this.findOne(updated.id);
  }

  async remove(id: string, actor: User): Promise<void> {
    const task = await this.findOne(id);

    await this.auditLogsService.create({
      actorId: actor.id,
      action: AuditAction.TASK_DELETED,
      taskId: task.id,
      taskTitle: task.title,
      metadata: {
        title: task.title,
        description: task.description,
        status: task.status,
        assignedUserId: task.assignedUserId,
      },
    });

    await this.tasksRepository.remove(task);
  }
}

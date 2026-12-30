import { projectsModule } from '@/modules/projects';
import { tasksModule } from '@/modules/tasks';
import { usersModule } from '@/modules/users';

// เพิ่ม module ใหม่ที่นี่ แต่ละ module มี { nav: { to, label, icon }, routes, role }
// role ไม่บังคับ ถ้าใส่ จะเห็นเมนูและเข้าได้เฉพาะสิทธิ์นั้น
export const modules = [tasksModule, projectsModule, usersModule];

"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Starting seed...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: adminPassword,
            role: client_1.Role.ADMIN,
        },
    });
    console.log(`Created admin: ${admin.email}`);
    const studentPassword = await bcrypt.hash('student123', 10);
    const student = await prisma.user.upsert({
        where: { email: 'student@example.com' },
        update: {},
        create: {
            email: 'student@example.com',
            name: 'Student User',
            password: studentPassword,
            role: client_1.Role.STUDENT,
        },
    });
    console.log(`Created student: ${student.email}`);
    const course = await prisma.course.upsert({
        where: { id: 'sample-course-1' },
        update: {},
        create: {
            id: 'sample-course-1',
            title: 'Introdução ao Desenvolvimento Web',
            description: 'Aprenda os fundamentos do desenvolvimento web moderno com HTML, CSS e JavaScript. Este curso é perfeito para iniciantes que querem começar sua jornada na programação.',
            price: 99.99,
            published: true,
            createdById: admin.id,
            thumbnail: '/uploads/images/course-thumbnail.jpg',
        },
    });
    console.log(`Created course: ${course.title}`);
    const lessons = [
        {
            title: 'Bem-vindo ao Curso',
            description: 'Introdução ao curso e overview do conteúdo',
            videoUrl: '/uploads/videos/lesson-1.mp4',
            duration: 300,
            order: 1,
        },
        {
            title: 'Fundamentos de HTML',
            description: 'Aprenda a estrutura básica de uma página web',
            videoUrl: '/uploads/videos/lesson-2.mp4',
            duration: 1200,
            order: 2,
        },
        {
            title: 'Estilizando com CSS',
            description: 'Introdução aos estilos e layout CSS',
            videoUrl: '/uploads/videos/lesson-3.mp4',
            duration: 1500,
            order: 3,
        },
    ];
    for (const lessonData of lessons) {
        await prisma.lesson.upsert({
            where: {
                id: `${course.id}-lesson-${lessonData.order}`,
            },
            update: {},
            create: {
                id: `${course.id}-lesson-${lessonData.order}`,
                ...lessonData,
                courseId: course.id,
            },
        });
    }
    console.log(`Created ${lessons.length} lessons`);
    await prisma.enrollment.upsert({
        where: {
            userId_courseId: {
                userId: student.id,
                courseId: course.id,
            },
        },
        update: {},
        create: {
            userId: student.id,
            courseId: course.id,
        },
    });
    console.log('Enrolled student in course');
    console.log('Seed completed!');
    console.log('\n--- Login Credentials ---');
    console.log('Admin: admin@example.com / admin123');
    console.log('Student: student@example.com / student123');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map
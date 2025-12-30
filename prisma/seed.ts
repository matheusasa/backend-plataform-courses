import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting seed...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: adminPassword,
            role: Role.ADMIN,
        },
    });
    console.log(`Created admin: ${admin.email}`);

    // Create student user
    const studentPassword = await bcrypt.hash('student123', 10);
    const student = await prisma.user.upsert({
        where: { email: 'student@example.com' },
        update: {},
        create: {
            email: 'student@example.com',
            name: 'Student User',
            password: studentPassword,
            role: Role.STUDENT,
        },
    });
    console.log(`Created student: ${student.email}`);

    // Create sample course
    const course = await prisma.course.upsert({
        where: { id: 'sample-course-1' },
        update: {},
        create: {
            id: 'sample-course-1',
            title: 'Introdução ao Desenvolvimento Web',
            description:
                'Aprenda os fundamentos do desenvolvimento web moderno com HTML, CSS e JavaScript. Este curso é perfeito para iniciantes que querem começar sua jornada na programação.',
            price: 99.99,
            published: true,
            createdById: admin.id,
            thumbnail: '/uploads/images/course-thumbnail.jpg',
        },
    });
    console.log(`Created course: ${course.title}`);

    // Create sample lessons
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

    // Enroll student in course (for testing)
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

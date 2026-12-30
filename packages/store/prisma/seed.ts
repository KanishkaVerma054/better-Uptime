import { prismaClient } from "../index";

const regions = [
    { id: "1aa5dc43-e380-4215-b717-27eb37d99ac2", name: "india" },
    { id: "9882cc35-b462-4f26-afd2-4cce624c5b06", name: "usa" },
    { id: "530452ab-ee92-4b12-aa13-e28e128af5bf", name: "europe" },
];

async function main() {
    for (const region of regions) {
        await prismaClient.region.upsert({
            where: { id: region.id },
            update: { name: region.name },
            create: region,
        });
        console.log(`Region "${region.name}" is ready`);
    }

    await prismaClient.$disconnect();
}
main();
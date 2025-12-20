import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { requireAdmin } from '../middleware/auth';
import * as fs from 'fs';
import * as path from 'path';
import crypto from 'crypto';

export async function productImageRoutes(server: FastifyInstance) {
  // POST /api/products/:id/images/upload - Upload product image
  server.post(
    '/:id/images/upload',
    {
      onRequest: [requireAdmin],
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };

      try {
        // Verify product exists
        const product = await prisma.product.findUnique({
          where: { id },
        });

        if (!product) {
          return reply.status(404).send({
            success: false,
            error: { message: 'Product not found' },
          });
        }

        // Get uploaded file
        const data = await request.file();

        if (!data) {
          return reply.status(400).send({
            success: false,
            error: { message: 'No file uploaded' },
          });
        }

        // Validate file type (images and webm video)
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/webm'];
        if (!allowedTypes.includes(data.mimetype)) {
          return reply.status(400).send({
            success: false,
            error: { message: 'Invalid file type. Only JPEG, PNG, WebP images and WebM video are allowed' },
          });
        }

        // Validate file size based on type
        const isVideo = data.mimetype === 'video/webm';
        const maxSize = isVideo ? 10 * 1024 * 1024 : 5 * 1024 * 1024; // 10MB for video, 5MB for images

        // Note: Fastify multipart already checks fileSize limit globally, but we add specific check here
        const fileBuffer = await data.toBuffer();
        if (fileBuffer.length > maxSize) {
          return reply.status(400).send({
            success: false,
            error: {
              message: `File size exceeds ${isVideo ? '10MB' : '5MB'} limit for ${isVideo ? 'video' : 'images'}`
            },
          });
        }

        // Get the extension from the uploaded file
        const ext = path.extname(data.filename);

        // Generate filename based on product name
        // Slugify product name: lowercase, replace spaces with hyphens, remove special chars
        const slugifiedName = product.name
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');

        // Count existing images to get the next number
        const existingCount = await prisma.productImage.count({
          where: { product_id: id },
        });

        const filename = `${slugifiedName}-${existingCount + 1}${ext}`;

        // Save file to public/images directory (relative to web app)
        const uploadDir = path.join(process.cwd(), '..', '..', 'apps', 'web', 'public', 'images');

        // Create directory if it doesn't exist
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filepath = path.join(uploadDir, filename);

        // Save file
        fs.writeFileSync(filepath, fileBuffer);

        // Check if this is the first image (make it primary)
        const existingImages = await prisma.productImage.count({
          where: { product_id: id },
        });

        const isPrimary = existingImages === 0;

        // If this should be primary, unset other primary images
        if (isPrimary) {
          await prisma.productImage.updateMany({
            where: {
              product_id: id,
              is_primary: true,
            },
            data: {
              is_primary: false,
            },
          });
        }

        // Create database entry
        const image = await prisma.productImage.create({
          data: {
            product_id: id,
            url: `/images/${filename}`,
            alt_text: data.filename,
            is_primary: isPrimary,
          },
        });

        return reply.status(201).send({
          success: true,
          data: image,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          error: { message: 'Failed to upload image' },
        });
      }
    }
  );

  // DELETE /api/products/:productId/images/:imageId - Delete product image
  server.delete(
    '/:productId/images/:imageId',
    {
      onRequest: [requireAdmin],
    },
    async (request, reply) => {
      const { productId, imageId } = request.params as { productId: string; imageId: string };

      try {
        // Find image
        const image = await prisma.productImage.findUnique({
          where: { id: imageId },
        });

        if (!image || image.product_id !== productId) {
          return reply.status(404).send({
            success: false,
            error: { message: 'Image not found' },
          });
        }

        // Delete file from filesystem
        const filename = path.basename(image.url);
        const filepath = path.join(process.cwd(), '..', '..', 'apps', 'web', 'public', 'images', filename);

        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }

        // Delete from database
        await prisma.productImage.delete({
          where: { id: imageId },
        });

        // If this was primary, make first remaining image primary
        if (image.is_primary) {
          const firstImage = await prisma.productImage.findFirst({
            where: { product_id: productId },
            orderBy: { created_at: 'asc' },
          });

          if (firstImage) {
            await prisma.productImage.update({
              where: { id: firstImage.id },
              data: { is_primary: true },
            });
          }
        }

        return reply.send({
          success: true,
          data: { message: 'Image deleted successfully' },
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          error: { message: 'Failed to delete image' },
        });
      }
    }
  );

  // PATCH /api/products/:productId/images/:imageId/primary - Set image as primary
  server.patch(
    '/:productId/images/:imageId/primary',
    {
      onRequest: [requireAdmin],
    },
    async (request, reply) => {
      const { productId, imageId } = request.params as { productId: string; imageId: string };

      try {
        // Verify image exists and belongs to product
        const image = await prisma.productImage.findUnique({
          where: { id: imageId },
        });

        if (!image || image.product_id !== productId) {
          return reply.status(404).send({
            success: false,
            error: { message: 'Image not found' },
          });
        }

        // Unset all primary images for this product
        await prisma.productImage.updateMany({
          where: {
            product_id: productId,
            is_primary: true,
          },
          data: {
            is_primary: false,
          },
        });

        // Set this image as primary
        const updatedImage = await prisma.productImage.update({
          where: { id: imageId },
          data: { is_primary: true },
        });

        return reply.send({
          success: true,
          data: updatedImage,
        });
      } catch (error) {
        server.log.error(error);
        return reply.status(500).send({
          success: false,
          error: { message: 'Failed to set primary image' },
        });
      }
    }
  );

  // GET /api/products/:id/images - Get all images for a product
  server.get('/:id/images', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const images = await prisma.productImage.findMany({
        where: { product_id: id },
        orderBy: [
          { is_primary: 'desc' },
          { created_at: 'asc' },
        ],
      });

      return reply.send({
        success: true,
        data: images,
      });
    } catch (error) {
      server.log.error(error);
      return reply.status(500).send({
        success: false,
        error: { message: 'Failed to fetch images' },
      });
    }
  });
}

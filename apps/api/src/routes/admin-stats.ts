import { FastifyInstance } from 'fastify';
import { prisma } from '@shop/db';
import { requireAdmin } from '../middleware/auth';

export async function adminStatsRoutes(server: FastifyInstance) {
  // GET /api/admin/stats - Get dashboard statistics
  server.get(
    '/stats',
    {
      onRequest: [requireAdmin],
    },
    async (request, reply) => {
      try {
        // Get total counts
        const [totalOrders, totalUsers, totalProducts, totalRevenue] = await Promise.all([
          prisma.order.count(),
          prisma.user.count(),
          prisma.product.count(),
          prisma.order.aggregate({
            _sum: {
              total_amount: true,
            },
          }),
        ]);

        // Get orders by status
        const ordersByStatus = await prisma.order.groupBy({
          by: ['status'],
          _count: {
            id: true,
          },
        });

        // Get sales by day for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const salesByDay = await prisma.$queryRaw<
          Array<{ date: string; revenue: number; orders: number }>
        >`
          SELECT
            DATE(created_at) as date,
            SUM(total_amount) as revenue,
            COUNT(*) as orders
          FROM orders
          WHERE created_at >= ${thirtyDaysAgo}
          GROUP BY DATE(created_at)
          ORDER BY date ASC
        `;

        // Get top selling products
        const topProducts = await prisma.$queryRaw<
          Array<{
            product_id: string;
            product_name: string;
            total_quantity: number;
            total_revenue: number;
          }>
        >`
          SELECT
            p.id as product_id,
            p.name as product_name,
            SUM(oi.quantity) as total_quantity,
            SUM(oi.price_at_order * oi.quantity) as total_revenue
          FROM order_items oi
          JOIN products p ON oi.product_id = p.id
          GROUP BY p.id, p.name
          ORDER BY total_quantity DESC
          LIMIT 10
        `;

        // Get recent orders
        const recentOrders = await prisma.order.findMany({
          take: 10,
          orderBy: {
            created_at: 'desc',
          },
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
            items: {
              include: {
                product: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        });

        return reply.code(200).send({
          success: true,
          data: {
            overview: {
              totalOrders,
              totalUsers,
              totalProducts,
              totalRevenue: Number(totalRevenue._sum.total_amount || 0),
            },
            ordersByStatus,
            salesByDay: salesByDay.map((day) => ({
              date: day.date,
              revenue: Number(day.revenue),
              orders: Number(day.orders),
            })),
            topProducts: topProducts.map((product) => ({
              product_id: product.product_id,
              product_name: product.product_name,
              total_quantity: Number(product.total_quantity),
              total_revenue: Number(product.total_revenue),
            })),
            recentOrders,
          },
        });
      } catch (error) {
        server.log.error(error);
        return reply.code(500).send({
          success: false,
          error: {
            message: 'Internal server error',
            statusCode: 500,
          },
        });
      }
    }
  );
}

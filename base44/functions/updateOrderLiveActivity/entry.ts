import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // Called by entity automation on order create
    const { event, data } = body;
    const orderId = event?.entity_id || data?.id;

    if (!orderId) {
      return Response.json({ error: 'Missing orderId' }, { status: 400 });
    }

    // Fetch the order
    const order = data || await base44.asServiceRole.entities.Order.get('Order', orderId);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });

    // Calculate loyalty points to award (1 pt per $1 spent)
    const pointsToAward = Math.floor((order.total || 0));

    // Log this live activity update
    console.log(`[LiveActivity] Order ${orderId} created for user ${order.userId} — total $${order.total}, awarding ${pointsToAward} pts`);

    // Optionally update order status to confirmed
    await base44.asServiceRole.entities.Order.update(orderId, {
      status: order.status === 'pending' ? 'confirmed' : order.status,
      loyaltyPointsEarned: pointsToAward
    });

    return Response.json({ success: true, orderId, pointsAwarded: pointsToAward });
  } catch (error) {
    console.error('updateOrderLiveActivity error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
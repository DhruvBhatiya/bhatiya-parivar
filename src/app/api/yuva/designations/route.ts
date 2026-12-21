import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getDesignations, addDesignation, updateDesignation, deleteDesignation } from '@/lib/yuva-db';

export async function GET() {
  try {
    const designations = await getDesignations();
    return NextResponse.json({ success: true, designations });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { name, description, display_order } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: 'Designation name is required.' }, { status: 400 });
    }

    const newDesig = await addDesignation(name, description || '', display_order);
    return NextResponse.json({ success: true, designation: newDesig });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { id, name, description, display_order } = body;

    if (!id || !name) {
      return NextResponse.json({ success: false, error: 'ID and Name are required.' }, { status: 400 });
    }

    const updated = await updateDesignation(id, name, description || '', display_order || 1);
    return NextResponse.json({ success: true, designation: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireFamilyAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Designation ID required.' }, { status: 400 });
    }

    const ok = await deleteDesignation(id);
    if (!ok) {
      return NextResponse.json({
        success: false,
        error: 'Cannot delete designation because it is currently assigned to one or more members.',
      }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Designation removed successfully.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}


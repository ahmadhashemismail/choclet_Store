import {pool} from "@/lib/db"
import {NextResponse} from "next/server"
import { getAdminApiError } from "@/lib/auth/admin"

export async function GET() {
    const authError = await getAdminApiError();
    if (authError) return authError;

    try {
        const res = await pool.query(
            "SELECT * FROM accounts ORDER BY id "
        );
        return NextResponse.json(res.rows, { status: 200 });
    } catch (error) {
        console.error('Error fetching accouts:', error);
        return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 });
    }
};

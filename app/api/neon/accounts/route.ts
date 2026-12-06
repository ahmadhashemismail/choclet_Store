import {pool} from "@/lib/db"
import {NextResponse} from "next/server"

export async function GET() {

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

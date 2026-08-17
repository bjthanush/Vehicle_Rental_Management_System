import * as bcrypt from 'bcrypt';

export async function bcryptHash(password: string, saltValue: number) {
     return await bcrypt.hash(password, saltValue);
}

export async function bcryptVerify(password: string, hash: string){
    return await bcrypt.compare(password, hash);
}
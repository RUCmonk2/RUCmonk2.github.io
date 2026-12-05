"use client";
import Cosmos3D from "../cosmos/cosmos-3d";
import { TcsCosmos } from "./tcs-cosmos";
import { type CosmosProps, stageProps } from "./tcs-cosmos-stage";
export default function TcsCosmos3D(props: CosmosProps) {
  return (
    <Cosmos3D {...stageProps(props)} fallbackView={<TcsCosmos {...props} />} />
  );
}
